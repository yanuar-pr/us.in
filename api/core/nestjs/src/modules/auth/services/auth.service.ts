import { Injectable } from '@nestjs/common';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { UsersRepository } from '../../users/repositories/users.repository';
import { LoginResult } from '../types/login-result.type';
import { PasswordHasherService } from '../../../common/security/password-hasher.service';
import { AccessTokenPayload } from '../interfaces/access-token-payload.interface';
import { MeResponseDto } from '../dtos/me.response.dto';
import { InvalidCredentialsException } from '../exceptions/auth.exceptions';
import { createHash, randomUUID } from 'crypto';
import { JwtRuntimeService } from './jwt-runtime.service';
import { RefreshSessionsRepository } from '../repositories/refresh-sessions.repository';
import { RefreshTokenPayload } from '../interfaces/refresh-token-payload.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersRepository: UsersRepository,
    private readonly passwordHasherService: PasswordHasherService,
    private readonly jwtRuntime: JwtRuntimeService,
    private readonly refreshSessionsRepository: RefreshSessionsRepository,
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
    // const refreshToken = await this.generateRefreshToken(loginRec.id);

    const refreshPayload = this.buildRefreshTokenPayload(loginRec.id);
    const refreshToken = await this.generateRefreshToken(refreshPayload);
    const refreshExpiresAt = this.getTokenExpiresAt(refreshToken);

    await this.refreshSessionsRepository.createLoginSession({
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

  private async generateRefreshToken(payload: RefreshTokenPayload): Promise<string> {
    return this.jwtService.signAsync(payload, this.getRefreshTokenSignOptions());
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

  // private async generateRefreshToken(sub: string): Promise<string> {
  //   const payload = {
  //     sub,
  //     jti: randomUUID(),
  //   };

  //   const options = {
  //     secret: this.jwtRuntime.getRefreshSecret(),
  //     expiresIn: this.jwtRuntime.getRefreshExpiresIn(),
  //     issuer: this.jwtRuntime.getRefreshIssuer(),
  //     audience: this.jwtRuntime.getRefreshAudience(),
  //   };

  //   return this.jwtService.signAsync(payload, options);
  // }
}
