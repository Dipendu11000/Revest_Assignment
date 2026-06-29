import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  ValidationPipe,
  UsePipes,
  ParseUUIDPipe,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto, UpdateOrderStatusDto } from './order.dto';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  async findAll(@Query('customerId') customerId?: string) {
    if (customerId) {
      const orders = this.ordersService.findByCustomer(customerId);
      return { success: true, count: orders.length, data: orders };
    }

    const orders = await this.ordersService.findAll();
    return { success: true, count: orders.length, data: orders };
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    const order = this.ordersService.findOne(id);
    return { success: true, data: order };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
  async create(@Body() dto: CreateOrderDto) {
    const order = await this.ordersService.create(dto);
    return {
      success: true,
      message: `Order ${order.orderNumber} placed successfully`,
      data: order,
    };
  }

  @Put(':id/status')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  async updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    const order = await this.ordersService.updateStatus(id, dto);
    return {
      success: true,
      message: `Order status updated to "${order.status}"`,
      data: order,
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return { success: true, ...(await this.ordersService.remove(id)) };
  }
}
