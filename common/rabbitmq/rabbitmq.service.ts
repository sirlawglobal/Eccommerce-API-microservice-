import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as amqp from 'amqp-connection-manager';
import { ConfirmChannel, ConsumeMessage } from 'amqplib';

export interface RabbitMQContext {
    payload: any;
    rawMessage: ConsumeMessage;
}

@Injectable()
export class RabbitmqService implements OnModuleInit, OnModuleDestroy {
    private readonly logger = new Logger(RabbitmqService.name);
    private connection: amqp.AmqpConnectionManager;
    private channelWrapper: amqp.ChannelWrapper;

    constructor(private readonly configService: ConfigService) { }

    async onModuleInit() {
        const url = this.configService.get<string>('RMQ_URL');
        if (!url) {
            this.logger.error('RMQ_URL not found in configuration');
            return;
        }

        this.connection = amqp.connect([url]);
        this.connection.on('connect', () => this.logger.log('RabbitMQ connected successfully'));
        this.connection.on('disconnect', (err) => this.logger.error('RabbitMQ disconnected', err.err));

        this.channelWrapper = this.connection.createChannel({
            json: true,
            setup: (channel: ConfirmChannel) => {
                // Assert exchanges here if needed globally
                return Promise.all([]);
            },
        });
    }

    async onModuleDestroy() {
        await this.channelWrapper.close();
        await this.connection.close();
    }

    async publish(exchange: string, routingKey: string, payload: any) {
        try {
            await this.channelWrapper.publish(exchange, routingKey, payload, {
                persistent: true,
            } as any);
            // this.logger.log(`Published message to ${exchange} with routingKey ${routingKey}`);
        } catch (error) {
            this.logger.error(`Failed to publish message: ${error.message}`);
            throw error;
        }
    }

    async subscribe(queue: string, callback: (context: RabbitMQContext) => Promise<void>) {
        if (!this.channelWrapper) {
            this.logger.error('Cannot subscribe: RabbitMQ channel not initialized');
            return;
        }
        await this.channelWrapper.addSetup(async (channel: ConfirmChannel) => {
            await channel.assertQueue(queue, { durable: true });
            await channel.consume(queue, async (msg) => {
                if (msg) {
                    try {
                        const payload = JSON.parse(msg.content.toString());
                        const context: RabbitMQContext = {
                            payload,
                            rawMessage: msg,
                        };
                        await callback(context);
                        channel.ack(msg);
                    } catch (error) {
                        this.logger.error(`Error processing message from queue ${queue}`, error);
                        // Optional: nack with requeue: false to send to DLQ if configured
                        channel.nack(msg, false, false);
                    }
                }
            });
        });
    }

    async assertExchange(exchange: string, type: 'direct' | 'topic' | 'fanout' | 'headers' = 'topic') {
        if (!this.channelWrapper) {
            this.logger.error('Cannot assert exchange: RabbitMQ channel not initialized');
            return;
        }
        await this.channelWrapper.addSetup(async (channel: ConfirmChannel) => {
            await channel.assertExchange(exchange, type, { durable: true });
            this.logger.log(`RabbitMQ exchange asserted: ${exchange} (type: ${type})`);
        });
    }
}
