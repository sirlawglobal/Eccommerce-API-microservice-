import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('outbox')
export class Outbox {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    type: string;

    @Column('json')
    payload: any;

    @Column({ default: 'pending' })
    status: 'pending' | 'published' | 'failed';

    @CreateDateColumn()
    createdAt: Date;
}
