import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersRepository } from '../../users/users.repository';
import { UserCredentialsRepository } from '../../users/user-credentials.repository';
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
    private readonly userCredentialsRepository: UserCredentialsRepository,
    private readonly passwordHasherService: PasswordHasherService,
  ) {}

  async login(username: string, password: string): Promise<LoginResponseDto> {
    // const user = await this.usersRepository.findOneByUsername(username);

    // if (!user) {
    //   throw new InvalidCredentialsException();
    // }

    // const credential = await this.userCredentialsRepository.findOneByUserId(user.id);

    // if (!credential) {
    //   throw new InvalidCredentialsException();
    // }
    const loginRec = await this.usersRepository.findLoginRecordByUsername(username);

    if (!loginRec) {
      throw new InvalidCredentialsException();
    }

    const hasher = this.passwordHasherService.getByHash(loginRec.password_hash);

    const valid = await hasher.verify(loginRec.password_hash, password);

    if (!valid) {
      throw new InvalidCredentialsException();
    }

    const payload = {
      sub: loginRec.id,
      username: loginRec.username,
    };

    const accessToken = await this.jwtService.signAsync(payload);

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
}
