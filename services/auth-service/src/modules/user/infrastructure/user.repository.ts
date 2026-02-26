import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../domain/user.entity';
import { IUserRepository } from '../domain/user.repository.interface';

@Injectable()
export class UserRepository implements IUserRepository {
    constructor(
        @InjectRepository(User)
        private readonly repository: Repository<User>,
    ) { }

    async findAll(): Promise<User[]> {
        return this.repository.find();
    }

    async findOne(id: string): Promise<User | null> {
        return this.repository.findOneBy({ id } as any);
    }

    async findByEmail(email: string): Promise<User | null> {
        return this.repository.findOneBy({ email });
    }

    async findByPhone(phone: string): Promise<User | null> {
        return this.repository.findOneBy({ phone });
    }

    create(data: Partial<User>): User {
        return this.repository.create(data);
    }

    async save(user: User): Promise<User> {
        return this.repository.save(user);
    }

    async delete(id: string): Promise<void> {
        await this.repository.delete(id);
    }
}
