import { Injectable, Logger } from '@nestjs/common';
import { OutboxRepository } from '../infrastructure/outbox.repository';
import { Outbox, OutboxDestinationType, OutboxStatus } from '../domain/outbox.entity';
import { QueryRunner, DataSource } from 'typeorm';
import { RabbitmqService } from '../../../../../../common/rabbitmq/rabbitmq.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class OutboxService {
    private logger = new Logger(OutboxService.name);
    private readonly MAX_RETRIES = 5;

    constructor(
        private readonly outboxRepository: OutboxRepository,
        private readonly rabbitMQService: RabbitmqService,
        private readonly dataSource: DataSource,
        private readonly configService: ConfigService,
    ) { }

    async reapStuckOutboxEntries(timeoutMinutes = 10) {
        const cutoff = new Date(Date.now() - timeoutMinutes * 60 * 1000);

        await this.outboxRepository
            .createQueryBuilder()
            .update(Outbox)
            .set({
                status: () =>
                    `IF(retryCount + 1 >= ${this.MAX_RETRIES}, '${OutboxStatus.DEAD}', '${OutboxStatus.FAILED}')`,
                retryCount: () => "retryCount + 1",
                processingStartedAt: null,
                nextRetryAt: () =>
                    `IF(retryCount + 1 >= ${this.MAX_RETRIES}, NULL, DATE_ADD(NOW(), INTERVAL 5 MINUTE))`,
            })
            .where("status = :status", { status: OutboxStatus.PROCESSING })
            .andWhere("processingStartedAt < :cutoff", { cutoff })
            .execute();
    }

    async fetchAndLockPendingOrFailed(limit = 20) {
        const queryRunner = this.dataSource.createQueryRunner();

        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const tasks = await queryRunner.manager
                .createQueryBuilder(Outbox, "outbox")
                .where("outbox.status IN (:...statuses)", {
                    statuses: [OutboxStatus.PENDING, OutboxStatus.FAILED],
                })
                .andWhere(
                    "(outbox.nextRetryAt IS NULL OR outbox.nextRetryAt <= :now)",
                    { now: new Date() }
                )
                .orderBy("outbox.createdAt", "ASC")
                .limit(limit)
                .setLock("pessimistic_write")
                .setOnLocked("skip_locked")
                .getMany();

            if (tasks.length === 0) {
                await queryRunner.rollbackTransaction();
                return [];
            }

            const ids = tasks.map(t => t.id);

            await queryRunner.manager
                .createQueryBuilder()
                .update(Outbox)
                .set({
                    status: OutboxStatus.PROCESSING,
                    processingStartedAt: () => "NOW()",
                })
                .whereInIds(ids)
                .execute();

            await queryRunner.commitTransaction();
            return tasks;
        } catch (err) {
            await queryRunner.rollbackTransaction();
            throw err;
        } finally {
            await queryRunner.release();
        }
    }

    async process(task: Outbox) {
        const exchange = this.configService.get<string>('RMQ_AUTH_EXCHANGE') || 'auth_exchange';
        try {
            await this.rabbitMQService.assertExchange(exchange, 'topic');
            switch (task.destinationType) {
                case OutboxDestinationType.MESSAGE_BROKER:
                    await this.rabbitMQService.publish(exchange, task.eventName, task.payload);
                    break;
                default:
                    this.logger.log("Default process");
            }
        } catch (error) {
            throw error;
        }
    }

    async markSuccess(id: string) {
        await this.outboxRepository.update(
            { id },
            {
                status: OutboxStatus.PROCESSED,
                processingStartedAt: null,
                nextRetryAt: null,
            }
        );
    }

    async markFailure(id: string, err: unknown) {
        const errorMessage =
            err instanceof Error
                ? err.message
                : JSON.stringify(err, Object.getOwnPropertyNames(err));

        await this.outboxRepository
            .createQueryBuilder()
            .update(Outbox)
            .set({
                status: () =>
                    `IF(retryCount + 1 >= ${this.MAX_RETRIES}, '${OutboxStatus.DEAD}', '${OutboxStatus.FAILED}')`,
                retryCount: () => "retryCount + 1",
                nextRetryAt: () =>
                    `IF(retryCount + 1 >= ${this.MAX_RETRIES}, NULL, DATE_ADD(NOW(), INTERVAL 5 MINUTE))`,
                lastError: errorMessage,
                processingStartedAt: null,
            })
            .where("id = :id", { id })
            .execute();
    }

    async create(payload: { eventName: string; payload: Record<string, any>; destinationType: OutboxDestinationType; }, runner?: QueryRunner) {
        const data = { ...payload };
        if (runner) {
            return await runner.manager.insert(Outbox, data);
        }
        return await this.outboxRepository.insert(data);
    }
}
