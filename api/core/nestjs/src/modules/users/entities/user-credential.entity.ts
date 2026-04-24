import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn } from 'typeorm';
import { UserEntity } from './user.entity';

@Entity({ name: 'user_credentials' })
export class UserCredentialEntity {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id!: string;

  @Column({ type: 'bigint', unique: true })
  user_id!: string;

  @Column({ length: 255 })
  password_hash!: string;

  @Column({ length: 20 })
  password_algo!: string;

  @OneToOne(() => UserEntity, (user) => user.credential)
  @JoinColumn({ name: 'user_id', referencedColumnName: 'id' })
  user!: UserEntity;
}
