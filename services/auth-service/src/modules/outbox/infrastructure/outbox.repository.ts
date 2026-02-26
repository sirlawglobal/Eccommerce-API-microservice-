import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Outbox } from '../domain/outbox.entity';

@Injectable()
export class OutboxRepository extends Repository<Outbox> {
    constructor(
        @InjectRepository(Outbox)
        repository: Repository<Outbox>,
    ) {
        super(repository.target, repository.manager, repository.queryRunner);
    }
}
