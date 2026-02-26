import { Injectable, Logger } from '@nestjs/common';
import { ISmsProvider, SmsOptions } from './sms.provider.interface';

@Injectable()
export class MockSmsProvider implements ISmsProvider {
    private readonly logger = new Logger(MockSmsProvider.name);

    async sendSms(options: SmsOptions): Promise<void> {
        this.logger.log(`[MOCK SMS] To: ${options.to} | Message: ${options.message}`);
        return Promise.resolve();
    }
}
