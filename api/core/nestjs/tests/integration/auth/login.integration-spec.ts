import { TestingModule } from '@nestjs/testing';
import { AuthService } from '../../../src/modules/auth/services/auth.service';
import { createTestModule, shutdownTestModule } from '../../helpers/test-module';

describe('AuthService Integration (MVP - Seed Based)', () => {
  let service: AuthService;
  let moduleRef: TestingModule;

  // Seed based records
  const VALID_USERNAME = 'tom';
  const VALID_PASSWORD = 'tom';
  const EXPECTED_DISPLAY_NAME = 'Tom';

  const INVALID_PASSWORD = 'wrong-password';

  beforeAll(async () => {
    moduleRef = await createTestModule();
    service = moduleRef.get(AuthService);
  });

  afterAll(async () => {
    await shutdownTestModule(moduleRef);
  });

  it('should login successfully with valid seed credentials', async () => {
    const result = await service.login(VALID_USERNAME, VALID_PASSWORD);

    expect(result.user.id).toBeDefined();
    expect(result.user.displayName).toBe(EXPECTED_DISPLAY_NAME);
    expect(result.token).toBeDefined();
  });

  it('should throw when password is wrong', async () => {
    await expect(service.login(VALID_USERNAME, INVALID_PASSWORD)).rejects.toThrow();
  });
});
