import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { Product, ProductStatus } from './product.entity';
import { CreateProductDto, UpdateProductDto } from './product.dto';

@Injectable()
export class ProductsService {
  // In-memory store — swappable with a DB repository without changing the service interface
  private readonly products: Map<string, Product> = new Map();

  constructor() {
    this.seed();
  }

  // Seed a couple of demo products so the service is immediately useful
  private seed(): void {
    const demo: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>[] = [
      {
        name: 'Wireless Bluetooth Headphones',
        description: 'Over-ear noise-cancelling headphones with 30-hour battery life',
        price: 2999,
        stock: 50,
        category: 'ELECTRONICS' as any,
        sku: 'ELEC-WBH-001',
        status: ProductStatus.ACTIVE,
      },
      {
        name: 'Slim Fit Formal Shirt',
        description: 'Premium cotton formal shirt, available in multiple sizes',
        price: 799,
        stock: 120,
        category: 'CLOTHING' as any,
        sku: 'CLO-SFS-002',
        status: ProductStatus.ACTIVE,
      },
      {
        name: 'Organic Basmati Rice 5kg',
        description: 'Aged premium organic basmati rice sourced from Punjab',
        price: 450,
        stock: 0,
        category: 'GROCERY' as any,
        sku: 'GRO-OBR-003',
        status: ProductStatus.OUT_OF_STOCK,
      },
    ];

    demo.forEach((d) => {
      const id = uuidv4();
      const now = new Date();
      this.products.set(id, { ...d, id, createdAt: now, updatedAt: now });
    });
  }

  findAll(): Product[] {
    return Array.from(this.products.values());
  }

  findOne(id: string): Product {
    const product = this.products.get(id);
    if (!product) {
      throw new NotFoundException(`Product with id "${id}" not found`);
    }
    return product;
  }

  create(dto: CreateProductDto): Product {
    // Enforce unique SKU
    const skuExists = Array.from(this.products.values()).some((p) => p.sku === dto.sku);
    if (skuExists) {
      throw new ConflictException(`A product with SKU "${dto.sku}" already exists`);
    }

    const now = new Date();
    const product: Product = {
      id: uuidv4(),
      name: dto.name,
      description: dto.description || '',
      price: dto.price,
      stock: dto.stock,
      category: dto.category,
      sku: dto.sku,
      status: dto.stock > 0 ? ProductStatus.ACTIVE : ProductStatus.OUT_OF_STOCK,
      createdAt: now,
      updatedAt: now,
    };

    this.products.set(product.id, product);
    return product;
  }

  update(id: string, dto: UpdateProductDto): Product {
    const existing = this.findOne(id); // throws if not found

    const updated: Product = {
      ...existing,
      ...dto,
      updatedAt: new Date(),
    };

    // Auto-manage status when stock changes
    if (dto.stock !== undefined && dto.status === undefined) {
      updated.status = dto.stock > 0 ? ProductStatus.ACTIVE : ProductStatus.OUT_OF_STOCK;
    }

    this.products.set(id, updated);
    return updated;
  }

  remove(id: string): { message: string } {
    this.findOne(id); // throws if not found
    this.products.delete(id);
    return { message: `Product "${id}" deleted successfully` };
  }

  // Called internally by Order Service — reduces stock when an order is placed
  reserveStock(id: string, quantity: number): Product {
    const product = this.findOne(id);

    if (product.status === ProductStatus.INACTIVE) {
      throw new BadRequestException(`Product "${product.name}" is currently inactive`);
    }

    if (product.stock < quantity) {
      throw new BadRequestException(
        `Insufficient stock for "${product.name}". Requested: ${quantity}, Available: ${product.stock}`,
      );
    }

    const updated: Product = {
      ...product,
      stock: product.stock - quantity,
      status: product.stock - quantity === 0 ? ProductStatus.OUT_OF_STOCK : product.status,
      updatedAt: new Date(),
    };

    this.products.set(id, updated);
    return updated;
  }

  // Restore stock if an order is cancelled
  releaseStock(id: string, quantity: number): Product {
    const product = this.findOne(id);

    const updated: Product = {
      ...product,
      stock: product.stock + quantity,
      status: ProductStatus.ACTIVE,
      updatedAt: new Date(),
    };

    this.products.set(id, updated);
    return updated;
  }
}
