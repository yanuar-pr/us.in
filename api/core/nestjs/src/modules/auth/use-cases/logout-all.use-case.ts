import { Injectable } from '@nestjs/common';
import { RefreshSessionsRepository } from '../repositories/refresh-sessions.repository';

@Injectable()
export class LogoutAllUseCase {
  constructor(private readonly refreshSessionsRepository: RefreshSessionsRepository) {}

  async execute(userId: string): Promise<void> {
    await this.refreshSessionsRepository.revokeAllByUserId(userId, new Date());
  }
}
