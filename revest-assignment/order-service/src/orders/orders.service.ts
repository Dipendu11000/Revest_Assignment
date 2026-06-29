import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { Order, OrderItem, OrderStatus } from './order.entity';
import { CreateOrderDto, UpdateOrderStatusDto } from './order.dto';
import { ProductClient } from './product.client';

const TAX_RATE = 0.18; // 18% GST
const SHIPPING_CHARGE = 99;
const FREE_SHIPPING_ABOVE = 999;

@Injectable()
export class OrdersService {
  private readonly orders: Map<string, Order> = new Map();
  private readonly logger = new Logger(OrdersService.name);
  private orderCounter = 1000;

  constructor(private readonly productClient: ProductClient) {}

  private generateOrderNumber(): string {
    this.orderCounter++;
    const timestamp = Date.now().toString().slice(-6);
    return `ORD-${timestamp}-${this.orderCounter}`;
  }

  async findAll(): Promise<Order[]> {
    return Array.from(this.orders.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    );
  }

  findOne(id: string): Order {
    const order = this.orders.get(id);
    if (!order) {
      throw new NotFoundException(`Order "${id}" not found`);
    }
    return order;
  }

  findByCustomer(customerId: string): Order[] {
    return Array.from(this.orders.values()).filter(
      (o) => o.customerId === customerId,
    );
  }

  async create(dto: CreateOrderDto): Promise<Order> {
    // Step 1: Validate all products exist and have sufficient stock
    // We fetch product details upfront before touching stock to avoid partial failures
    const productDetails = await Promise.all(
      dto.items.map((item) => this.productClient.getProduct(item.productId)),
    );

    // Step 2: Build order line items with real product data from Product Service
    const orderItems: OrderItem[] = dto.items.map((item, index) => {
      const product = productDetails[index];
      const unitPrice = product.price;
      return {
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        quantity: item.quantity,
        unitPrice,
        totalPrice: unitPrice * item.quantity,
      };
    });

    // Step 3: Calculate totals
    const subtotal = orderItems.reduce((sum, item) => sum + item.totalPrice, 0);
    const tax = parseFloat((subtotal * TAX_RATE).toFixed(2));
    const shippingCharge = subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_CHARGE;
    const total = parseFloat((subtotal + tax + shippingCharge).toFixed(2));

    // Step 4: Reserve stock for each item — if any fail the order is not created
    const reservedItems: { productId: string; quantity: number }[] = [];
    try {
      for (const item of dto.items) {
        await this.productClient.reserveStock(item.productId, item.quantity);
        reservedItems.push(item);
      }
    } catch (error) {
      // Rollback all successfully reserved stock before bubbling the error up
      this.logger.warn('Reservation failed, rolling back reserved stock...');
      for (const reserved of reservedItems) {
        await this.productClient.releaseStock(reserved.productId, reserved.quantity);
      }
      throw error;
    }

    // Step 5: Persist the order
    const now = new Date();
    const order: Order = {
      id: uuidv4(),
      orderNumber: this.generateOrderNumber(),
      customerId: dto.customerId,
      customerEmail: dto.customerEmail,
      items: orderItems,
      shippingAddress: dto.shippingAddress,
      paymentMethod: dto.paymentMethod,
      status: OrderStatus.CONFIRMED,
      subtotal,
      tax,
      shippingCharge,
      total,
      notes: dto.notes,
      createdAt: now,
      updatedAt: now,
    };

    this.orders.set(order.id, order);
    this.logger.log(`Order ${order.orderNumber} created for customer ${dto.customerId}`);
    return order;
  }

  async updateStatus(id: string, dto: UpdateOrderStatusDto): Promise<Order> {
    const order = this.findOne(id);

    // Validate status transitions
    const allowedTransitions: Partial<Record<OrderStatus, OrderStatus[]>> = {
      [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
      [OrderStatus.CONFIRMED]: [OrderStatus.PROCESSING, OrderStatus.CANCELLED],
      [OrderStatus.PROCESSING]: [OrderStatus.SHIPPED, OrderStatus.CANCELLED],
      [OrderStatus.SHIPPED]: [OrderStatus.DELIVERED],
      [OrderStatus.DELIVERED]: [],
      [OrderStatus.CANCELLED]: [],
    };

    const allowed = allowedTransitions[order.status] || [];
    if (!allowed.includes(dto.status)) {
      throw new BadRequestException(
        `Cannot transition order from "${order.status}" to "${dto.status}"`,
      );
    }

    // Release stock back to Product Service if order is cancelled
    if (dto.status === OrderStatus.CANCELLED) {
      for (const item of order.items) {
        await this.productClient.releaseStock(item.productId, item.quantity);
      }
    }

    const updated: Order = { ...order, status: dto.status, updatedAt: new Date() };
    this.orders.set(id, updated);
    return updated;
  }

  async remove(id: string): Promise<{ message: string }> {
    const order = this.findOne(id);

    if (![OrderStatus.CANCELLED, OrderStatus.DELIVERED].includes(order.status)) {
      throw new BadRequestException(
        'Only cancelled or delivered orders can be deleted',
      );
    }

    this.orders.delete(id);
    return { message: `Order "${order.orderNumber}" deleted successfully` };
  }
}
