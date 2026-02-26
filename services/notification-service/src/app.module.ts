import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { RabbitmqModule } from '../../../common/rabbitmq/rabbitmq.module';
import { CustomerProcessor } from './customer.processor';
import { EmailService } from './services/email.service';
import { SmsService } from './services/sms.service';
import { NodemailerProvider } from './providers/nodemailer.provider';
import { MockSmsProvider } from './providers/mock-sms.provider';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    RabbitmqModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    CustomerProcessor,
    EmailService,
    SmsService,
    {
      provide: 'EmailProvider',
      useClass: NodemailerProvider,
    },
    {
      provide: 'SmsProvider',
      useClass: MockSmsProvider,
    },
  ],
})
export class AppModule { }
