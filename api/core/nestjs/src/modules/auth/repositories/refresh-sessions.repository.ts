import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, IsNull, Repository } from 'typeorm';
import { RefreshSessionEntity } from '../entities/refresh-session.entity';
import { CreateRefreshSessionParams } from '../types/create-refresh-session-params.type';
import { DB_LOCK_MODE } from '../../../common/infrastructure/database/database-lock-modes';

@Injectable()
export class RefreshSessionsRepository {
  constructor(
    @InjectRepository(RefreshSessionEntity)
    private readonly repo: Repository<RefreshSessionEntity>,
  ) {}

  async createRefreshSession(
    params: CreateRefreshSessionParams,
    manager?: EntityManager,
  ): Promise<void> {
    await this.getRepo(manager).insert({
      user_id: params.userId,
      jti: params.jti,
      refresh_token_hash: params.refreshTokenHash,
      expires_at: params.expiresAt,
      revoked_at: null,
      replaced_by_jti: null,
    });
  }

  async findActiveSession(
    userId: string,
    jti: string,
    now: Date,
    manager?: EntityManager,
    options?: { forUpdate?: boolean },
  ): Promise<RefreshSessionEntity | null> {
    const repo = manager ? manager.getRepository(RefreshSessionEntity) : this.repo;

    const qb = repo
      .createQueryBuilder('session')
      .innerJoinAndSelect('session.user', 'user')
      .where('session.user_id = :userId', { userId })
      .andWhere('session.jti = :jti', { jti })
      .andWhere('session.revoked_at IS NULL')
      .andWhere('session.replaced_by_jti IS NULL')
      .andWhere('session.expires_at > :now', { now });

    if (manager && options?.forUpdate) {
      qb.setLock(DB_LOCK_MODE.PESSIMISTIC_WRITE, undefined, ['session']);
    }

    return qb.getOne();
  }

  async revokeAndReplaceSession(
    jti: string,
    replacedByJti: string,
    revokedAt: Date,
    manager?: EntityManager,
  ): Promise<boolean> {
    const result = await this.getRepo(manager).update(
      { jti, revoked_at: IsNull(), replaced_by_jti: IsNull() },
      {
        revoked_at: revokedAt,
        replaced_by_jti: replacedByJti,
      },
    );

    return (result.affected ?? 0) === 1;
  }

  async revokeSession(jti: string, revokedAt: Date, manager?: EntityManager): Promise<boolean> {
    const result = await this.getRepo(manager).update(
      { jti, revoked_at: IsNull(), replaced_by_jti: IsNull() },
      {
        revoked_at: revokedAt,
      },
    );

    return (result.affected ?? 0) === 1;
  }

  async revokeAllByUserId(
    userId: string,
    revokedAt: Date,
    manager?: EntityManager,
  ): Promise<number> {
    const result = await this.getRepo(manager).update(
      { user_id: userId, revoked_at: IsNull(), replaced_by_jti: IsNull() },
      {
        revoked_at: revokedAt,
      },
    );

    return result.affected ?? 0;
  }

  private getRepo(manager?: EntityManager): Repository<RefreshSessionEntity> {
    return manager ? manager.getRepository(RefreshSessionEntity) : this.repo;
  }
}
