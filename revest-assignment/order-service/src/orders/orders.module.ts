import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { ProductClient } from './product.client';

@Module({
  controllers: [OrdersController],
  providers: [OrdersService, ProductClient],
})
export class OrdersModule {}
