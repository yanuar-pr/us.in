import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity({ name: 'user_credentials' })
export class UserCredentialEntity {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ type: 'bigint', unique: true })
  user_id: number;

  @Column({ length: 255 })
  password_hash: string;

  @Column({ length: 20 })
  password_algo: string;
}
