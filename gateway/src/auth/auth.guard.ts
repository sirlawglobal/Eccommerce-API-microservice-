import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import Redis from 'ioredis';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthGuard implements CanActivate {
    private redisClient: Redis;

    constructor(private configService: ConfigService) {
        this.redisClient = new Redis(this.configService.get<string>('REDIS_URL')!);
    }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const sessionId = request.headers['x-session-id'] || request.headers['authorization']?.split(' ')[1];

        if (!sessionId) {
            // Allow public routes if needed, but for now we enforce session
            const path = request.path;
            if (path.includes('/auth/signup') || path.includes('/auth/verify') || path.includes('/auth/login')) {
                return true;
            }
            throw new UnauthorizedException('Session ID is missing');
        }

        const sessionData = await this.redisClient.get(sessionId);
        if (!sessionData) {
            throw new UnauthorizedException('Invalid or expired session');
        }

        const user = JSON.parse(sessionData);
        request.user = user;

        // Inject internal headers for microservices
        request.headers['x-user-id'] = user.userId;
        request.headers['x-user-role'] = user.role;

        return true;
    }
}
