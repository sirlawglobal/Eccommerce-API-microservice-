import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

export enum OutboxStatus {
    PENDING = 'pending',
    PROCESSING = 'processing',
    PROCESSED = 'processed',
    FAILED = 'failed',
    DEAD = 'dead',
}

export enum OutboxDestinationType {
    MESSAGE_BROKER = 'message_broker',
}

@Entity('outbox')
export class Outbox {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    eventName: string;

    @Column('json')
    payload: string; // Stored as JSON string

    @Column({
        type: 'enum',
        enum: OutboxStatus,
        default: OutboxStatus.PENDING,
    })
    status: OutboxStatus;

    @Column({
        type: 'enum',
        enum: OutboxDestinationType,
        default: OutboxDestinationType.MESSAGE_BROKER,
    })
    destinationType: OutboxDestinationType;

    @Column({ default: 0 })
    retryCount: number;

    @Column({ type: 'text', nullable: true })
    lastError: string;

    @Column({ type: 'timestamp', nullable: true })
    processingStartedAt: Date | null;

    @Column({ type: 'timestamp', nullable: true })
    nextRetryAt: Date | null;

    @CreateDateColumn()
    createdAt: Date;
}
