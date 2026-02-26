import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './modules/user/user.module';
import { RedisModule } from './modules/redis/redis.module';
import { OutboxModule } from './modules/outbox/outbox.module';
import { User } from './modules/user/domain/user.entity';
import { Outbox } from './modules/outbox/domain/outbox.entity';
import { RabbitmqModule } from '../../../common/rabbitmq/rabbitmq.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USERNAME'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_DATABASE'),
        entities: [User, Outbox],
        synchronize: true, // Only for development
      }),
    }),
    UserModule,
    RedisModule,
    OutboxModule,
    RabbitmqModule,
  ],
})
export class AppModule { }
