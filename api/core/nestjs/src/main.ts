import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { ApiResponseInterceptor } from './common/interceptors/api-response.interceptor';
import { ConfigService } from '@nestjs/config';
import { ApiExceptionFilter } from './common/filters/api-exception.filter';
import { ValidationException } from './common/exceptions/validation.exception';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(cookieParser());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      exceptionFactory: (errors) => {
        const details = errors.map((err) => {
          // use fallback
          const constraints = err.constraints ? Object.values(err.constraints) : ['Invalid value'];

          return {
            field: err.property,
            errors: constraints,
          };
        });

        return new ValidationException(details);
        // return new HttpException(
        //   {
        //     code: 'VALIDATION_ERROR',
        //     message: 'Validation failed',
        //     details: errors.map((err) => ({
        //       field: err.property,
        //       errors: Object.values(err.constraints ?? {}),
        //     })),
        //   },
        //   400,
        // );
      },
    }),
  );

  app.useGlobalInterceptors(new ApiResponseInterceptor());
  app.useGlobalFilters(new ApiExceptionFilter());

  const config = app.get(ConfigService);
  const port = config.getOrThrow<number>('port');
  await app.listen(port);
}
void bootstrap();
