import { Injectable, Inject } from '@nestjs/common';
import type { ISmsProvider, SmsOptions } from '../providers/sms.provider.interface';

@Injectable()
export class SmsService {
    constructor(
        @Inject('SmsProvider') private readonly smsProvider: ISmsProvider,
    ) { }

    async sendSms(options: SmsOptions): Promise<void> {
        return this.smsProvider.sendSms(options);
    }
}
