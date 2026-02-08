import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersRepository } from '../../users/users.repository';
import { UserCredentialsRepository } from '../../users/user-credentials.repository';
import { AUTH_CONSTANTS, AUTH_ERRORS } from './../auth.constants';
import { LoginResult } from '../interfaces/login-result.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersRepository: UsersRepository,
    private readonly UserCredentialsRepository: UserCredentialsRepository,
  ) {}

  async login(username: string, password: string): Promise<LoginResult> {
    const user = await this.usersRepository.findOneByUsername(username);

    if (!user) {
      throw new UnauthorizedException(AUTH_ERRORS.INVALID_CREDENTIALS);
    }

    const credential = await this.UserCredentialsRepository.findOneByUserId(user.id);

    if (!credential) {
      throw new UnauthorizedException(AUTH_ERRORS.INVALID_CREDENTIALS);
    }

    if (credential.password_algo !== AUTH_CONSTANTS.PASSWORD_ALGO_BCRYPT) {
      throw new UnauthorizedException(AUTH_ERRORS.UNSUPPORTED_PASSWORD_ALGORITHM);
    }

    const passwordValid = await bcrypt.compare(password, credential.password_hash);

    if (!passwordValid) {
      throw new UnauthorizedException(AUTH_ERRORS.INVALID_CREDENTIALS);
    }

    const payload = {
      sub: user.id,
      username: user.username,
    };

    const token = await this.jwtService.signAsync(payload);

    return {
      token,
      user: {
        id: user.id,
        displayName: user.display_name,
      },
    };
  }
}
