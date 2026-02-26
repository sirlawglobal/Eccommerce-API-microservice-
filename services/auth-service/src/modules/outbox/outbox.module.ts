import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Outbox } from './domain/outbox.entity';
import { OutboxRepository } from './infrastructure/outbox.repository';
import { OutboxService } from './application/outbox.service';
import { OutboxWorker } from './application/outbox.worker';
import { RabbitmqModule } from '../../../../../common/rabbitmq/rabbitmq.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Outbox]),
        RabbitmqModule,
    ],
    providers: [OutboxRepository, OutboxService, OutboxWorker],
    exports: [OutboxRepository, OutboxService],
})
export class OutboxModule { }
