import { Injectable, Inject } from '@nestjs/common';
import type { IEmailProvider, EmailOptions } from '../providers/email.provider.interface';

@Injectable()
export class EmailService {
    constructor(
        @Inject('EmailProvider') private readonly emailProvider: IEmailProvider,
    ) { }

    async sendEmail(options: EmailOptions): Promise<void> {
        return this.emailProvider.sendEmail(options);
    }
}
