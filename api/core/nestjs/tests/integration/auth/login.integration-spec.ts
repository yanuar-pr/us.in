import { TestingModule } from '@nestjs/testing';
import { AuthService } from '../../../src/modules/auth/services/auth.service';
import { createTestModule, shutdownTestModule } from '../../helpers/test-module';
import { JwtService } from '@nestjs/jwt';
import { USERS } from '../../fixtures/users';

describe('AuthService Integration (MVP - Seed Based)', () => {
  let service: AuthService;
  let moduleRef: TestingModule;
  let jwtService: JwtService;

  const tom = USERS.TOM;
  const INVALID_PASSWORD = 'wrong-password';

  beforeAll(async () => {
    moduleRef = await createTestModule();
    jwtService = moduleRef.get(JwtService);
    service = moduleRef.get(AuthService);
  });

  afterAll(async () => {
    await shutdownTestModule(moduleRef);
  });

  it('should login successfully with valid seed credentials', async () => {
    const result = await service.login(tom.username, tom.password);

    expect(result.user.id).toBeDefined();
    expect(result.user.displayName).toBe(tom.displayName);
    expect(result.accessToken).toBeDefined();

    // ---- Decode access token ----
    const decodedAccess = jwtService.decode<unknown>(result.accessToken);

    expect(decodedAccess).not.toBeNull();
    expect(typeof decodedAccess).toBe('object');
    expect(decodedAccess).toHaveProperty('iat');
    expect(decodedAccess).toHaveProperty('exp');
    expect(decodedAccess).toHaveProperty('iss');
    expect(decodedAccess).toHaveProperty('aud');
  });

  it('should throw when password is wrong', async () => {
    await expect(service.login(tom.username, INVALID_PASSWORD)).rejects.toThrow();
  });
});
