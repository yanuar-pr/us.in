import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersRepository } from '../../users/repositories/users.repository';
import { LoginResult } from '../types/login-result.type';
import { PasswordHasherService } from '../../../common/security/password-hasher.service';
import { AccessTokenPayload } from '../interfaces/access-token-payload.interface';
import { MeResponseDto } from '../dtos/me.response.dto';
import { InvalidCredentialsException } from '../exceptions/auth.exceptions';
import { randomUUID } from 'crypto';
import { JwtRuntimeService } from './jwt-runtime.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersRepository: UsersRepository,
    private readonly passwordHasherService: PasswordHasherService,
    private readonly jwtRuntime: JwtRuntimeService,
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
    const refreshToken = await this.generateRefreshToken(loginRec.id);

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

  private async generateRefreshToken(sub: string): Promise<string> {
    const payload = {
      sub,
      jti: randomUUID(),
    };

    const options = {
      secret: this.jwtRuntime.getRefreshSecret(),
      expiresIn: this.jwtRuntime.getRefreshExpiresIn(),
      issuer: this.jwtRuntime.getRefreshIssuer(),
      audience: this.jwtRuntime.getRefreshAudience(),
    };

    return this.jwtService.signAsync(payload, options);
  }
}
