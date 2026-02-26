import * as nodemailer from 'nodemailer';
import { IEmailProvider, EmailOptions } from './email.provider.interface';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class NodemailerProvider implements IEmailProvider {
    private transporter: nodemailer.Transporter;
    private readonly logger = new Logger(NodemailerProvider.name);

    constructor(private configService: ConfigService) {
        const host = this.configService.get<string>('SMTP_HOST');
        const port = this.configService.get<number>('SMTP_PORT');
        const user = this.configService.get<string>('SMTP_USER');
        const pass = this.configService.get<string>('SMTP_PASS');

        this.transporter = nodemailer.createTransport({
            host,
            port,
            secure: port === 465, // true for 465, false for other ports
            auth: {
                user,
                pass,
            },
            family: 4, // Force IPv4 to avoid ENETUNREACH in some network environments
        } as any);
    }

    async sendEmail(options: EmailOptions): Promise<void> {
        const from = options.from || this.configService.get<string>('SMTP_FROM');
        try {
            await this.transporter.sendMail({
                from,
                to: options.to,
                subject: options.subject,
                text: options.text,
                html: options.html,
            });
            this.logger.log(`Email sent successfully to ${options.to}`);
        } catch (error) {
            this.logger.error(`Failed to send email to ${options.to}`, error.stack);
            throw error;
        }
    }
}
