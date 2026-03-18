import { Controller, Post, Body, UseInterceptors, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from '../services/auth.service';
import { LoginRequestDto } from '../dtos/login.request.dto';
import { AccessTokenInterceptor } from '../interceptors/access-token.interceptor';
import { LoginResult } from '../interfaces/login-result.interface';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(AccessTokenInterceptor)
  async login(@Body() dto: LoginRequestDto): Promise<LoginResult> {
    return this.authService.login(dto.username, dto.password);
  }
}
