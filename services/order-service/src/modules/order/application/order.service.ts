import { Injectable, BadRequestException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CartService } from '../../cart/application/cart.service';
import { Order } from '../domain/order.entity';
import { OrderItem } from '../domain/order-item.entity';
import { OutboxService } from '../../outbox/application/outbox.service';
import { OutboxDestinationType } from '../../outbox/domain/outbox.entity';

@Injectable()
export class OrderService {
    constructor(
        private readonly dataSource: DataSource,
        private readonly cartService: CartService,
        private readonly outboxService: OutboxService,
    ) { }

    async checkout(userId: string) {
        const cartItems = await this.cartService.getCart(userId);
        if (cartItems.length === 0) {
            throw new BadRequestException('Cart is empty');
        }

        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            // Create Order
            const order = new Order();
            order.userId = userId;
            order.status = 'pending';
            order.totalAmount = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

            const savedOrder = await queryRunner.manager.save(order);

            // Create Order Items
            for (const item of cartItems) {
                const orderItem = new OrderItem();
                orderItem.order = savedOrder;
                orderItem.productId = item.productId;
                orderItem.quantity = item.quantity;
                orderItem.price = item.price;
                await queryRunner.manager.save(orderItem);
            }

            // Create Outbox Event
            await this.outboxService.create({
                eventName: 'order_created',
                payload: {
                    orderId: savedOrder.id,
                    userId,
                    totalAmount: order.totalAmount,
                    items: cartItems,
                },
                destinationType: OutboxDestinationType.MESSAGE_BROKER,
            }, queryRunner);

            await queryRunner.commitTransaction();

            // Clear Cart (Outside transaction if Redis, but usually done after success)
            await this.cartService.clearCart(userId);

            return savedOrder;
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    async getOrders(userId: string) {
        return this.dataSource.getRepository(Order).find({
            where: { userId },
            relations: ['items'],
        });
    }

    async getOrderById(orderId: string) {
        return this.dataSource.getRepository(Order).findOne({
            where: { id: orderId },
            relations: ['items'],
        });
    }
}
