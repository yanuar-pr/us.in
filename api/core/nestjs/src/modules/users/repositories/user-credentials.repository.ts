import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserCredentialEntity } from '../entities/user-credential.entity';

@Injectable()
export class UserCredentialsRepository {
  constructor(
    @InjectRepository(UserCredentialEntity)
    private readonly repo: Repository<UserCredentialEntity>,
  ) {}

  async findOneByUserId(userId: string): Promise<UserCredentialEntity | null> {
    return this.repo.findOneBy({
      user_id: userId,
    });
  }
}
