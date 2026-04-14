import { Controller, Post, Body, HttpCode, HttpStatus, Get, UseGuards, Req } from '@nestjs/common';
import { AuthService } from '../services/auth.service';
import { LoginRequestDto } from '../dtos/login.request.dto';
import { LoginResult } from '../interfaces/login-result.interface';
import { JwtAccessGuard } from '../guards/jwt-access.guard';
import { AccessTokenPayload } from '../interfaces/access-token-payload.interface';
import type { MeResponse } from '../interfaces/me-response.interface';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: LoginRequestDto): Promise<LoginResult> {
    return this.authService.login(dto.username, dto.password);
  }

  @Get('me')
  @UseGuards(JwtAccessGuard)
  getMe(@Req() req: { user: AccessTokenPayload }): MeResponse {
    return this.authService.getMe(req.user);
  }
}
