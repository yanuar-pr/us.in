import {
  Controller,
  Post,
  Body,
  UseInterceptors,
  HttpCode,
  HttpStatus,
  Get,
  UseGuards,
  Req,
} from '@nestjs/common';
import { AuthService } from '../services/auth.service';
import { LoginRequestDto } from '../dtos/login.request.dto';
import { AccessTokenInterceptor } from '../interceptors/access-token.interceptor';
import { LoginResult } from '../interfaces/login-result.interface';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { JwtPayload } from '../interfaces/jwt-payload.interface';
import type { MeResponse } from '../interfaces/me-response.interface';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(AccessTokenInterceptor)
  async login(@Body() dto: LoginRequestDto): Promise<LoginResult> {
    return this.authService.login(dto.username, dto.password);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMe(@Req() req: { user: JwtPayload }): MeResponse {
    return this.authService.getMe(req.user);
  }
}
