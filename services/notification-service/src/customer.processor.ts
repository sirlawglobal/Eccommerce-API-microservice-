import { Injectable, OnApplicationBootstrap, Logger } from '@nestjs/common';
import { RabbitmqService } from '../../../common/rabbitmq/rabbitmq.service';
import { EmailService } from './services/email.service';
import { SmsService } from './services/sms.service';

@Injectable()
export class CustomerProcessor implements OnApplicationBootstrap {
    private readonly logger = new Logger(CustomerProcessor.name);

    constructor(
        private readonly rmqService: RabbitmqService,
        private readonly emailService: EmailService,
        private readonly smsService: SmsService,
    ) { }

    async onApplicationBootstrap() {
        // Subscribe to customer-related queues
        await this.rmqService.subscribe('customer.created.queue', async (context) => {
            const payload = context.payload;
            this.logger.log(`DEBUG PAYLOAD (customer.created.queue): ${JSON.stringify(payload)}`);

            try {
                this.logger.log(`AUDIT: Processing CustomerEmailVerification | email=${payload.email}`);

                await this.emailService.sendEmail({
                    to: payload.email,
                    subject: 'Verify Your Email',
                    html: `<h1>Welcome!</h1><p>Please verify your email address.</p>`,
                });

                this.logger.log(`AUDIT: Email verification sent | email=${payload.email}`);
            } catch (error) {
                this.logger.error(`ERROR: CustomerEmailVerification | email=${payload.email}`, error);
                throw error;
            }
        });

        await this.rmqService.subscribe('customer.queue', async (context) => {
            const { rawMessage, payload } = context;
            const routingKey = rawMessage.fields.routingKey;
            this.logger.log(`DEBUG: Received message on customer.queue with routingKey: ${routingKey}`);

            try {
                switch (routingKey) {
                    case 'user_created':
                        this.logger.log(`AUDIT: Handling user_created event for email=${payload.email}`);

                        await this.emailService.sendEmail({
                            to: payload.email,
                            subject: 'Account Created',
                            text: `Welcome to CredPal! Your account has been created successfully.`,
                        });

                        if (payload.phone) {
                            await this.smsService.sendSms({
                                to: payload.phone,
                                message: 'Welcome to CredPal! Your account is ready.',
                            });
                        }
                        break;

                    case 'order_created':
                        this.logger.log(`AUDIT: Handling order_created event for orderId=${payload.orderId}`);

                        await this.emailService.sendEmail({
                            to: payload.email,
                            subject: 'Order Confirmation',
                            text: `Your order #${payload.orderId} has been placed successfully.`,
                        });
                        break;

                    default:
                        this.logger.warn(`WARNING: Unhandled routingKey: ${routingKey}`);
                }
            } catch (error) {
                this.logger.error(`ERROR: Failed to process event ${routingKey}`, error.stack);
            }
        });
    }
}
