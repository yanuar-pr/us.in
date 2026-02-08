import { Controller, Post, Body, UseInterceptors, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from '../services/auth.service';
import { LoginRequestDto } from '../dto/login.request.dto';
// import { CookieRuntimeService } from '../services/cookie.runtime.service';
import { AccessTokenInterceptor } from '../interceptors/access-token.interceptor';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    // private readonly cookieRuntime: CookieRuntimeService,
  ) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(AccessTokenInterceptor)
  async login(@Body() dto: LoginRequestDto) {
    return this.authService.login(dto.username, dto.password);

    // async login(@Body() dto: LoginRequestDto, @Res({ passthrough: true }) res: Response) {
    // const { token, user } = await this.authService.login(dto.username, dto.password);

    // res.cookie(AUTH_CONSTANTS.COOKIE_NAME, token, {
    //   httpOnly: AUTH_CONSTANTS.COOKIE_HTTP_ONLY,
    //   secure: this.cookieRuntime.isSecure(),
    //   sameSite: AUTH_CONSTANTS.COOKIE_SAME_SITE,
    // });

    // return user;
  }
}
