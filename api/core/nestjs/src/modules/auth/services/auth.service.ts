import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersRepository } from '../../users/users.repository';
import { UserCredentialsRepository } from '../../users/user-credentials.repository';
import { AUTH_ERRORS } from './../auth.constants';
import { LoginResult } from '../interfaces/login-result.interface';
import { PasswordHasherService } from '../../../common/security/password-hasher.service';
import { JwtRuntimeService } from './jwt-runtime.service';
import { JwtPayload } from '../interfaces/jwt-payload.interface';
import { MeResponse } from '../interfaces/me-response.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersRepository: UsersRepository,
    private readonly userCredentialsRepository: UserCredentialsRepository,
    private readonly passwordHasherService: PasswordHasherService,
    private readonly jwtRuntime: JwtRuntimeService,
  ) {}

  async login(username: string, password: string): Promise<LoginResult> {
    const user = await this.usersRepository.findOneByUsername(username);

    if (!user) {
      throw new UnauthorizedException(AUTH_ERRORS.INVALID_CREDENTIALS);
    }

    const credential = await this.userCredentialsRepository.findOneByUserId(user.id);

    if (!credential) {
      throw new UnauthorizedException(AUTH_ERRORS.INVALID_CREDENTIALS);
    }

    const hasher = this.passwordHasherService.getByHash(credential.password_hash);

    const valid = await hasher.verify(credential.password_hash, password);

    if (!valid) {
      throw new UnauthorizedException(AUTH_ERRORS.INVALID_CREDENTIALS);
    }

    const payload = {
      sub: user.id,
      username: user.username,
    };

    const accessTokenOptions = {
      expiresIn: this.jwtRuntime.getExpiresIn(),
      secret: this.jwtRuntime.getSecret(),
    };

    const token = await this.jwtService.signAsync(payload, accessTokenOptions);

    return {
      token,
      user: {
        id: user.id,
        displayName: user.display_name,
      },
    };
  }

  getMe(payload: JwtPayload): MeResponse {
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
}
