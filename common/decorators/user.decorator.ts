import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const User = createParamDecorator(
    (data: unknown, ctx: ExecutionContext) => {
        const request = ctx.switchToHttp().getRequest();
        return {
            userId: request.headers['x-user-id'],
            role: request.headers['x-user-role'],
        };
    },
);
