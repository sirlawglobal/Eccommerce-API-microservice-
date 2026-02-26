import { Injectable, ConflictException, BadRequestException, UnauthorizedException, Inject } from '@nestjs/common';
import type { IUserRepository } from '../domain/user.repository.interface';
import { OutboxService } from '../../outbox/application/outbox.service';
import { RedisService } from '../../redis/application/redis.service';
import { SignupDto } from '../api/dto/signup.dto';
import { VerifyDto } from '../api/dto/verify.dto';
import { LoginDto } from '../api/dto/login.dto';
import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { OutboxDestinationType } from '../../outbox/domain/outbox.entity';

@Injectable()
export class AuthService {
    constructor(
        @Inject('IUserRepository')
        private readonly userRepository: IUserRepository,
        private readonly outboxService: OutboxService,
        private readonly redisService: RedisService,
        private readonly dataSource: DataSource,
    ) { }

    async signup(dto: SignupDto) {
        const existingEmail = await this.userRepository.findByEmail(dto.email);
        if (existingEmail) throw new ConflictException('Email already exists');

        const existingPhone = await this.userRepository.findByPhone(dto.phone);
        if (existingPhone) throw new ConflictException('Phone number already exists');

        const passwordHash = await bcrypt.hash(dto.password, 10);
        const otp = Math.floor(100000 + Math.random() * 900000).toString(); // Simulated OTP

        // Start Transaction
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const user = this.userRepository.create({
                ...dto,
                passwordHash,
                isVerified: false,
            });

            const savedUser = await queryRunner.manager.save(user);

            // Save to Outbox using the professional pattern
            await this.outboxService.create({
                eventName: 'user_created',
                payload: {
                    email: user.email,
                    otp,
                    globalId: savedUser.id // Adding globalId as seen in user's sample
                },
                destinationType: OutboxDestinationType.MESSAGE_BROKER,
            }, queryRunner);

            await queryRunner.commitTransaction();
            return { message: 'Signup successful, please verify your account', userId: savedUser.id };
        } catch (err) {
            await queryRunner.rollbackTransaction();
            throw err;
        } finally {
            await queryRunner.release();
        }
    }

    async verify(dto: VerifyDto) {
        const user = await this.userRepository.findByEmail(dto.email);
        if (!user) throw new BadRequestException('User not found');

        user.isVerified = true;
        await this.userRepository.save(user);

        return { message: 'Account verified successfully' };
    }

    async login(dto: LoginDto) {
        const user = await this.userRepository.findByEmail(dto.email);
        if (!user) throw new UnauthorizedException('Invalid credentials');

        if (!user.isVerified) {
            throw new UnauthorizedException('Please verify your account first');
        }

        const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
        if (!isPasswordValid) throw new UnauthorizedException('Invalid credentials');

        const sessionId = uuidv4();
        const sessionData = {
            userId: user.id,
            email: user.email,
            role: user.role,
        };

        // Store session in Redis for 24 hours
        await this.redisService.set(sessionId, sessionData, 3600 * 24);

        return {
            message: 'Login successful',
            sessionId,
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
            }
        };
    }
}
