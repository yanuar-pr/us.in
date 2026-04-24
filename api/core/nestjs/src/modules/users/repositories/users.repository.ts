import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from '../entities/user.entity';
import { UserLoginRecord } from '../types/user-login.record';

@Injectable()
export class UsersRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly repo: Repository<UserEntity>,
  ) {}

  async findOneByUsername(username: string): Promise<UserEntity | null> {
    return this.repo.findOneBy({
      username: username,
    });
  }

  async findLoginRecordByUsername(username: string): Promise<UserLoginRecord | null> {
    const row = await this.repo
      .createQueryBuilder('user')
      .innerJoin('user.credential', 'credential')
      .select('user.id', 'id')
      .addSelect('user.username', 'username')
      .addSelect('user.display_name', 'display_name')
      .addSelect('credential.password_hash', 'password_hash')
      .where('user.username = :username', { username })
      .getRawOne<UserLoginRecord>();

    return row ?? null;
  }
}
