import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersRepository } from '../../users/repositories/users.repository';
import { LoginResponseDto } from '../dtos/login.response.dto';
import { PasswordHasherService } from '../../../common/security/password-hasher.service';
import { AccessTokenPayload } from '../interfaces/access-token-payload.interface';
import { MeResponseDto } from '../dtos/me.response.dto';
import { InvalidCredentialsException } from '../exceptions/auth.exceptions';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersRepository: UsersRepository,
    private readonly passwordHasherService: PasswordHasherService,
  ) {}

  async login(username: string, password: string): Promise<LoginResponseDto> {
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

    return {
      accessToken,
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
}
