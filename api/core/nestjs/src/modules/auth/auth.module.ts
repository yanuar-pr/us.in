import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './controllers/auth.controller';
import { AuthService } from './services/auth.service';
import { CookieRuntimeService } from './services/cookie.runtime.service';
import { JwtRuntimeService } from './services/jwt-runtime.service';
import { JwtRuntimeModule } from './services/jwt-runtime.module';
import { UsersRepository } from '../users/repositories/users.repository';
import { UserCredentialsRepository } from '../users/repositories/user-credentials.repository';
import { UserEntity } from '../users/entities/user.entity';
import { UserCredentialEntity } from '../users/entities/user-credential.entity';
import { SecurityModule } from '../../common/security/security.module';
import { DatabaseModule } from '../../common/infrastructure/database/database.module';
import { JwtAccessStrategy } from './strategies/jwt-access.strategy';
import { JwtRefreshStrategy } from './strategies/jwt-refresh.strategy';
import { RefreshSessionEntity } from './entities/refresh-session.entity';
import { RefreshSessionsRepository } from './repositories/refresh-sessions.repository';
import { LogoutAllUseCase } from './use-cases/logout-all.use-case';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserEntity, UserCredentialEntity, RefreshSessionEntity]),
    JwtRuntimeModule,
    JwtModule.registerAsync({
      imports: [JwtRuntimeModule],
      inject: [JwtRuntimeService],
      useFactory: (jwtRuntime: JwtRuntimeService) => ({
        secret: jwtRuntime.getAccessSecret(),
        signOptions: {
          expiresIn: jwtRuntime.getAccessExpiresIn(),
          issuer: jwtRuntime.getAccessIssuer(),
          audience: jwtRuntime.getAccessAudience(),
        },
        verifyOptions: {
          issuer: jwtRuntime.getAccessIssuer(),
          audience: jwtRuntime.getAccessAudience(),
        },
      }),
    }),
    SecurityModule,
    DatabaseModule,
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    UsersRepository,
    UserCredentialsRepository,
    RefreshSessionsRepository,
    CookieRuntimeService,
    JwtAccessStrategy,
    JwtRefreshStrategy,
    LogoutAllUseCase,
  ],
})
export class AuthModule {}
