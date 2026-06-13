import { Injectable } from '@nestjs/common';
import { JwtService, JwtSignOptions, JwtVerifyOptions } from '@nestjs/jwt';
import { UsersRepository } from '../../users/repositories/users.repository';
import { LoginResult } from '../types/login-result.type';
import { RefreshResult } from '../types/refresh-result.type';
import { PasswordHasherService } from '../../../common/security/password-hasher.service';
import { AccessTokenPayload } from '../interfaces/access-token-payload.interface';
import { MeResponseDto } from '../dtos/me.response.dto';
import { InvalidCredentialsException, UnauthorizedException } from '../exceptions/auth.exceptions';
import { createHash, randomUUID, timingSafeEqual } from 'crypto';
import { JwtRuntimeService } from './jwt-runtime.service';
import { RefreshSessionsRepository } from '../repositories/refresh-sessions.repository';
import { RefreshTokenPayload } from '../interfaces/refresh-token-payload.interface';
import { TransactionManager } from '../../../common/infrastructure/database/transaction.manager';
import ms from 'ms';
import { RefreshSessionEntity } from '../entities/refresh-session.entity';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersRepository: UsersRepository,
    private readonly passwordHasherService: PasswordHasherService,
    private readonly jwtRuntime: JwtRuntimeService,
    private readonly refreshSessionsRepository: RefreshSessionsRepository,
    private readonly transactionManager: TransactionManager,
  ) {}

  async login(username: string, password: string): Promise<LoginResult> {
    const loginRec = await this.usersRepository.findLoginRecordByUsername(username);

    if (!loginRec) {
      throw new InvalidCredentialsException();
    }

    const hasher = this.passwordHasherService.getByHash(loginRec.password_hash);

    const valid = await hasher.verify(loginRec.password_hash, password);

    if (!valid) {
      throw new InvalidCredentialsException();
    }

    const accessToken = await this.generateAccessToken(loginRec.id, loginRec.username);

    const refreshPayload = this.buildRefreshTokenPayload(loginRec.id);
    const refreshToken = await this.generateRefreshToken(refreshPayload);
    const refreshExpiresAt = this.getTokenExpiresAt(refreshToken);

    await this.refreshSessionsRepository.createRefreshSession({
      userId: loginRec.id,
      jti: refreshPayload.jti,
      refreshTokenHash: this.hashRefreshToken(refreshToken),
      expiresAt: refreshExpiresAt,
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: loginRec.id,
        displayName: loginRec.display_name,
      },
    };
  }

  getMe(payload: AccessTokenPayload): MeResponseDto {
    const { sub, username, iat, exp } = payload;

    return {
      id: sub,
      username,
      issuedAt: iat,
      expiresAt: exp,
    };
  }

  async hashPasswordForNewUser(password: string): Promise<string> {
    return this.passwordHasherService.getDefault().hash(password);
  }

  async refresh(refreshToken: string, refreshPayload: RefreshTokenPayload): Promise<RefreshResult> {
    const now = new Date();

    const refreshSession = await this.refreshSessionsRepository.findActiveSession(
      refreshPayload.sub,
      refreshPayload.jti,
      now,
    );

    if (!refreshSession) {
      throw new UnauthorizedException();
    }

    // subject validation
    if (refreshSession.user_id !== refreshPayload.sub) {
      throw new UnauthorizedException();
    }

    // user validation
    const accessUser = refreshSession.user;

    if (!accessUser) {
      throw new UnauthorizedException();
    }

    // token hash validation
    const incomingHash = this.hashRefreshToken(refreshToken);

    const isMatch = timingSafeEqual(
      Buffer.from(refreshSession.refresh_token_hash),
      Buffer.from(incomingHash),
    );

    if (!isMatch) {
      throw new UnauthorizedException();
    }

    const accessToken = await this.generateAccessToken(accessUser.id, accessUser.username);

    let newRefreshToken: string | undefined;

    if (this.shouldRotateRefreshToken(refreshSession.expires_at, now)) {
      newRefreshToken = await this.rotateRefreshToken(refreshSession, accessUser, now);
    }

    return {
      accessToken,
      refreshToken: newRefreshToken,
    };
  }

  async logout(refreshToken: string | null): Promise<void> {
    if (!refreshToken) {
      return;
    }

    const refreshPayload = await this.getLogoutRefreshPayload(refreshToken);

    if (!refreshPayload?.jti) {
      return;
    }

    await this.refreshSessionsRepository.revokeSession(refreshPayload.jti, new Date());
  }

  private async generateAccessToken(sub: string, username: string): Promise<string> {
    const payload = {
      sub,
      username,
    };

    return this.jwtService.signAsync(payload);
  }

  private buildRefreshTokenPayload(sub: string): RefreshTokenPayload {
    return {
      sub,
      jti: randomUUID(),
    };
  }

  private getRefreshTokenSignOptions(): JwtSignOptions {
    return {
      secret: this.jwtRuntime.getRefreshSecret(),
      expiresIn: this.jwtRuntime.getRefreshExpiresIn(),
      issuer: this.jwtRuntime.getRefreshIssuer(),
      audience: this.jwtRuntime.getRefreshAudience(),
    };
  }

  private getRefreshTokenVerifyOptions(): JwtVerifyOptions {
    return {
      secret: this.jwtRuntime.getRefreshSecret(),
      issuer: this.jwtRuntime.getRefreshIssuer(),
      audience: this.jwtRuntime.getRefreshAudience(),
      ignoreExpiration: true,
    };
  }

  private async getLogoutRefreshPayload(refreshToken: string): Promise<RefreshTokenPayload | null> {
    try {
      const payload = await this.jwtService.verifyAsync<RefreshTokenPayload>(
        refreshToken,
        this.getRefreshTokenVerifyOptions(),
      );

      if (typeof payload.sub !== 'string' || typeof payload.jti !== 'string') {
        return null;
      }

      return payload;
    } catch {
      return null;
    }
  }

  private async generateRefreshToken(payload: RefreshTokenPayload): Promise<string> {
    return this.jwtService.signAsync(payload, this.getRefreshTokenSignOptions());
  }

  private shouldRotateRefreshToken(expiresAt: Date, now: Date): boolean {
    return (
      expiresAt.getTime() - now.getTime() <= ms(this.jwtRuntime.getRefreshRotateBeforeExpiresIn())
    );
  }

  private async rotateRefreshToken(
    refreshSession: RefreshSessionEntity,
    accessUser: UserEntity,
    now: Date,
  ): Promise<string> {
    const payload = this.buildRefreshTokenPayload(accessUser.id);
    const token = await this.generateRefreshToken(payload);
    const expiresAt = this.getTokenExpiresAt(token);

    await this.transactionManager.run(async (manager) => {
      const success = await this.refreshSessionsRepository.revokeAndReplaceSession(
        refreshSession.jti,
        payload.jti,
        now,
        manager,
      );

      if (!success) {
        throw new UnauthorizedException();
      }

      await this.refreshSessionsRepository.createRefreshSession(
        {
          userId: accessUser.id,
          jti: payload.jti,
          refreshTokenHash: this.hashRefreshToken(token),
          expiresAt: expiresAt,
        },
        manager,
      );
    });

    return token;
  }

  private getTokenExpiresAt(token: string): Date {
    const decoded = this.jwtService.decode<RefreshTokenPayload>(token);

    if (!decoded || typeof decoded === 'string' || !decoded.exp) {
      throw new Error('Token expiry could not be determined.');
    }

    return new Date(decoded.exp * 1000);
  }

  private hashRefreshToken(refreshToken: string): string {
    return createHash('sha256').update(refreshToken).digest('hex');
  }
}
