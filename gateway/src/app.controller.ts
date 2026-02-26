import { Controller, All, Req, Res, Next, UseGuards } from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';
import proxy from 'express-http-proxy';
import { ConfigService } from '@nestjs/config';
import { AuthGuard } from './auth/auth.guard';

@Controller()
export class AppController {
  private authServiceUrl: string;
  private catalogServiceUrl: string;

  constructor(private configService: ConfigService) {
    this.authServiceUrl = this.configService.get<string>('AUTH_SERVICE_URL')!;
    this.catalogServiceUrl = this.configService.get<string>('CATALOG_SERVICE_URL')!;
  }

  @All('auth/*')
  handleAuth(@Req() req: Request, @Res() res: Response, @Next() next: NextFunction) {
    return proxy(this.authServiceUrl)(req, res, next);
  }

  @UseGuards(AuthGuard)
  @All('catalog/*')
  handleCatalog(@Req() req: Request, @Res() res: Response, @Next() next: NextFunction) {
    return proxy(this.catalogServiceUrl)(req, res, next);
  }

  // Catch-all for other services like Order/Payment
  @UseGuards(AuthGuard)
  @All('order/*')
  handleOrder(@Req() req: Request, @Res() res: Response, @Next() next: NextFunction) {
    const orderServiceUrl = this.configService.get<string>('ORDER_SERVICE_URL')!;
    return proxy(orderServiceUrl)(req, res, next);
  }

  @UseGuards(AuthGuard)
  @All('payment/*')
  handlePayment(@Req() req: Request, @Res() res: Response, @Next() next: NextFunction) {
    const paymentServiceUrl = this.configService.get<string>('PAYMENT_SERVICE_URL')!;
    return proxy(paymentServiceUrl)(req, res, next);
  }
}
