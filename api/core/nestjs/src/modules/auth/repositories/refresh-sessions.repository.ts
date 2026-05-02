import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RefreshSessionEntity } from '../entities/refresh-session.entity';

export interface CreateLoginRefreshSessionInput {
  userId: string;
  jti: string;
  refreshTokenHash: string;
  expiresAt: Date;
}

@Injectable()
export class RefreshSessionsRepository {
  constructor(
    @InjectRepository(RefreshSessionEntity)
    private readonly repo: Repository<RefreshSessionEntity>,
  ) {}

  async createLoginSession(input: CreateLoginRefreshSessionInput): Promise<void> {
    await this.repo.insert({
      user_id: input.userId,
      jti: input.jti,
      refresh_token_hash: input.refreshTokenHash,
      expires_at: input.expiresAt,
      revoked_at: null,
      replaced_by_jti: null,
    });
  }
}
