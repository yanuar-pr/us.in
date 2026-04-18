import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersRepository } from '../../users/users.repository';
import { UserCredentialsRepository } from '../../users/user-credentials.repository';
// import { AUTH_ERRORS } from './../auth.constants';
import { LoginResult } from '../interfaces/login-result.interface';
import { PasswordHasherService } from '../../../common/security/password-hasher.service';
import { AccessTokenPayload } from '../interfaces/access-token-payload.interface';
import { MeResponse } from '../interfaces/me-response.interface';
import { InvalidCredentialsException } from '../exceptions/auth.exceptions';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersRepository: UsersRepository,
    private readonly userCredentialsRepository: UserCredentialsRepository,
    private readonly passwordHasherService: PasswordHasherService,
  ) {}

  async login(username: string, password: string): Promise<LoginResult> {
    const user = await this.usersRepository.findOneByUsername(username);

    if (!user) {
      // throw new UnauthorizedException(AUTH_ERRORS.INVALID_CREDENTIALS);
      throw new InvalidCredentialsException();
    }

    const credential = await this.userCredentialsRepository.findOneByUserId(user.id);

    if (!credential) {
      // throw new UnauthorizedException(AUTH_ERRORS.INVALID_CREDENTIALS);
      throw new InvalidCredentialsException();
    }

    const hasher = this.passwordHasherService.getByHash(credential.password_hash);

    const valid = await hasher.verify(credential.password_hash, password);

    if (!valid) {
      // throw new UnauthorizedException(AUTH_ERRORS.INVALID_CREDENTIALS);
      throw new InvalidCredentialsException();
    }

    const payload = {
      sub: user.id,
      username: user.username,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      user: {
        id: user.id,
        displayName: user.display_name,
      },
    };
  }

  getMe(payload: AccessTokenPayload): MeResponse {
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
