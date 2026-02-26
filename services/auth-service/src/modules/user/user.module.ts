import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './domain/user.entity';
import { UserRepository } from './infrastructure/user.repository';
import { AuthService } from './application/auth.service';
import { AuthController } from './api/auth.controller';
import { OutboxModule } from '../outbox/outbox.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([User]),
        OutboxModule,
    ],
    controllers: [AuthController],
    providers: [
        AuthService,
        {
            provide: 'IUserRepository',
            useClass: UserRepository,
        },
    ],
    exports: [AuthService, 'IUserRepository'],
})
export class UserModule { }
