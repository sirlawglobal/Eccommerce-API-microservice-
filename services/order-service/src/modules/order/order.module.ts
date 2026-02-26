import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './domain/order.entity';
import { OrderItem } from './domain/order-item.entity';
import { OrderService } from './application/order.service';
import { OrderController } from './api/order.controller';
import { CartModule } from '../cart/cart.module';
import { OutboxModule } from '../outbox/outbox.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Order, OrderItem]),
        CartModule,
        OutboxModule,
    ],
    controllers: [OrderController],
    providers: [OrderService],
    exports: [OrderService],
})
export class OrderModule { }
