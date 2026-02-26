import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { OrderService } from '../application/order.service';
import { CartService } from '../../cart/application/cart.service';
import { User } from '../../../../../../common/decorators/user.decorator';

@Controller('order')
export class OrderController {
    constructor(
        private readonly orderService: OrderService,
        private readonly cartService: CartService,
    ) { }

    @Post('cart')
    addToCart(@User() user: any, @Body() body: { foodId: string; quantity: number; price: number }) {
        return this.cartService.addToCart(user.userId, body.foodId, body.quantity, body.price);
    }

    @Get('cart')
    getCart(@User() user: any) {
        return this.cartService.getCart(user.userId);
    }

    @Post('checkout')
    checkout(@User() user: any) {
        return this.orderService.checkout(user.userId);
    }

    @Get(':id')
    getOrder(@Param('id') id: string) {
        return this.orderService.getOrderById(id);
    }
}
