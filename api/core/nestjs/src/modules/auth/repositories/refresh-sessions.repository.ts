import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RefreshSessionEntity } from '../entities/refresh-session.entity';
import { CreateRefreshSessionInput } from '../types/create-refresh-session-input.type';

@Injectable()
export class RefreshSessionsRepository {
  constructor(
    @InjectRepository(RefreshSessionEntity)
    private readonly repo: Repository<RefreshSessionEntity>,
  ) {}

  async createRefreshSession(input: CreateRefreshSessionInput): Promise<void> {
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
