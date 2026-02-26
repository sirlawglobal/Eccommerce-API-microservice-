import { Injectable } from '@nestjs/common';
import { RedisService } from '../../redis/application/redis.service';

@Injectable()
export class CartService {
    constructor(private readonly redisService: RedisService) { }

    private getCartKey(userId: string): string {
        return `cart:${userId}`;
    }

    async addToCart(userId: string, foodId: string, quantity: number, price: number) {
        const key = this.getCartKey(userId);
        const cart = (await this.redisService.get(key)) || [];

        const existingIndex = cart.findIndex((item) => item.foodId === foodId);
        if (existingIndex > -1) {
            cart[existingIndex].quantity += quantity;
        } else {
            cart.push({ foodId, quantity, price });
        }

        await this.redisService.set(key, cart, 3600 * 24); // 24h TTL
        return cart;
    }

    async getCart(userId: string) {
        const key = this.getCartKey(userId);
        return (await this.redisService.get(key)) || [];
    }

    async clearCart(userId: string) {
        const key = this.getCartKey(userId);
        await this.redisService.del(key);
    }
}
