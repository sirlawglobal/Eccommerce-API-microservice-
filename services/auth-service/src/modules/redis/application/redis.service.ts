import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit {
    private redisClient: Redis;

    constructor(private configService: ConfigService) { }

    onModuleInit() {
        const redisUrl = this.configService.get<string>('REDIS_URL');
        if (!redisUrl) {
            throw new Error('REDIS_URL is not defined in environment');
        }
        this.redisClient = new Redis(redisUrl);
    }

    async set(key: string, value: any, ttl?: number): Promise<void> {
        const data = JSON.stringify(value);
        if (ttl) {
            await this.redisClient.set(key, data, 'EX', ttl);
        } else {
            await this.redisClient.set(key, data);
        }
    }

    async get(key: string): Promise<any> {
        const data = await this.redisClient.get(key);
        return data ? JSON.parse(data) : null;
    }

    async del(key: string): Promise<void> {
        await this.redisClient.del(key);
    }
}
