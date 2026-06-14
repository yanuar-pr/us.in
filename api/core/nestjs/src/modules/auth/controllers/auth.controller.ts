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
import { RefreshResponseDto } from '../dtos/refresh.response.dto';
import { LogoutResponseDto } from '../dtos/logout.response.dto';
import { JwtAccessGuard } from '../guards/jwt-access.guard';
import { JwtRefreshGuard } from '../guards/jwt-refresh.guard';
import { AccessTokenPayload } from '../interfaces/access-token-payload.interface';
import { MeResponseDto } from '../dtos/me.response.dto';
import { CookieRuntimeService } from '../services/cookie.runtime.service';
import type { Response } from 'express';
import { RefreshRequestUser } from '../interfaces/refresh-request-user.interface';
import type { RequestWithCookies } from '../interfaces/request-with-cookies.interface';
import { extractRefreshToken } from '../utils/jwt-refresh-token-extractor.util';
import { LogoutAllUseCase } from '../use-cases/logout-all.use-case';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly cookieRuntime: CookieRuntimeService,
    private readonly logoutAllUseCase: LogoutAllUseCase,
  ) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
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

  @Post('refresh')
  @UseGuards(JwtRefreshGuard)
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Req() req: { user: RefreshRequestUser },
    @Res({ passthrough: true }) res: Response,
  ): Promise<RefreshResponseDto> {
    const result = await this.authService.refresh(req.user.refreshToken, req.user);

    if (result.refreshToken) {
      this.cookieRuntime.setRefreshTokenCookie(res, result.refreshToken);
    }

    return {
      accessToken: result.accessToken,
    };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(
    @Req() req: RequestWithCookies,
    @Res({ passthrough: true }) res: Response,
  ): Promise<LogoutResponseDto> {
    const refreshToken = extractRefreshToken(req);

    this.cookieRuntime.clearRefreshTokenCookie(res);
    await this.authService.logout(refreshToken);

    return {
      status: 'ok',
    };
  }

  @Post('logout-all')
  @UseGuards(JwtAccessGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async logoutAll(
    @Req() req: { user: AccessTokenPayload },
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    await this.logoutAllUseCase.execute(req.user.sub);
    this.cookieRuntime.clearRefreshTokenCookie(res);
  }

  @Get('me')
  @UseGuards(JwtAccessGuard)
  getMe(@Req() req: { user: AccessTokenPayload }): MeResponseDto {
    return this.authService.getMe(req.user);
  }
}
