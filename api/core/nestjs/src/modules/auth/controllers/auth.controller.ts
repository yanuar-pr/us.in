import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Get,
  UseGuards,
  Req,
  Res,
} from '@nestjs/common';
import { AuthService } from '../services/auth.service';
import { LoginRequestDto } from '../dtos/login.request.dto';
import { LoginResponseDto } from '../dtos/login.response.dto';
import { JwtAccessGuard } from '../guards/jwt-access.guard';
import { AccessTokenPayload } from '../interfaces/access-token-payload.interface';
import { MeResponseDto } from '../dtos/me.response.dto';
import { CookieRuntimeService } from '../services/cookie.runtime.service';
import type { Response } from 'express';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly cookieRuntime: CookieRuntimeService,
  ) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  // async login(@Body() dto: LoginRequestDto): Promise<LoginResponseDto> {
  //   return this.authService.login(dto.username, dto.password);
  async login(
    @Body() dto: LoginRequestDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<LoginResponseDto> {
    const result = await this.authService.login(dto.username, dto.password);

    this.cookieRuntime.setRefreshTokenCookie(res, result.refreshToken);

    return {
      accessToken: result.accessToken,
      user: result.user,
    };
  }

  @Get('me')
  @UseGuards(JwtAccessGuard)
  getMe(@Req() req: { user: AccessTokenPayload }): MeResponseDto {
    return this.authService.getMe(req.user);
  }
}
