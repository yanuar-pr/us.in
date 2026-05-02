import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'refresh_sessions' })
@Index('uq_refresh_sessions_jti', ['jti'], { unique: true })
@Index('idx_refresh_sessions_user_id', ['user_id'])
@Index('idx_refresh_sessions_expires_at', ['expires_at'])
@Index('idx_refresh_sessions_user_active', ['user_id', 'revoked_at', 'expires_at'])
export class RefreshSessionEntity {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id!: string;

  @Column({ type: 'bigint' })
  user_id!: string;

  @Column({ length: 64 })
  jti!: string;

  @Column({ length: 255 })
  refresh_token_hash!: string;

  @Column({ type: 'timestamp' })
  expires_at!: Date;

  @Column({ type: 'timestamp', nullable: true })
  revoked_at!: Date | null;

  @Column({ type: 'varchar', length: 64, nullable: true })
  replaced_by_jti!: string | null;

  @CreateDateColumn({ type: 'timestamp' })
  created_at!: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at!: Date;
}
