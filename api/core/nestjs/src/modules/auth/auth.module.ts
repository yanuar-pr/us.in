import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './controllers/auth.controller';
import { AccessTokenInterceptor } from './interceptors/access-token.interceptor';
import { AuthService } from './services/auth.service';
import { CookieRuntimeService } from './services/cookie.runtime.service';
import { JwtRuntimeService } from './services/jwt-runtime.service';
import { JwtRuntimeModule } from './services/jwt-runtime.module';
import { UsersRepository } from '../users/users.repository';
import { UserCredentialsRepository } from '../users/user-credentials.repository';
import { UserEntity } from '../users/entities/user.entity';
import { UserCredentialEntity } from '../users/entities/user-credential.entity';
import { SecurityModule } from '../../common/security/security.module';
import { JwtStrategy } from './strategies/jwt.strategy';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserEntity, UserCredentialEntity]),
    JwtRuntimeModule,
    JwtModule.registerAsync({
      imports: [JwtRuntimeModule],
      inject: [JwtRuntimeService],
      useFactory: (jwtRuntime: JwtRuntimeService) => ({
        secret: jwtRuntime.getSecret(),
        signOptions: {
          expiresIn: jwtRuntime.getExpiresIn(),
          issuer: jwtRuntime.getIssuer(),
          audience: jwtRuntime.getAudience(),
        },
        verifyOptions: {
          issuer: jwtRuntime.getIssuer(),
          audience: jwtRuntime.getAudience(),
        },
      }),
    }),
    SecurityModule,
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    UsersRepository,
    UserCredentialsRepository,
    CookieRuntimeService,
    AccessTokenInterceptor,
    JwtStrategy,
  ],
})
export class AuthModule {}
