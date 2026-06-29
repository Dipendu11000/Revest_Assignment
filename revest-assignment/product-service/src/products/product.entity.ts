export enum ProductCategory {
  ELECTRONICS = 'ELECTRONICS',
  CLOTHING = 'CLOTHING',
  GROCERY = 'GROCERY',
  FURNITURE = 'FURNITURE',
  SPORTS = 'SPORTS',
  OTHER = 'OTHER',
}

export enum ProductStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  OUT_OF_STOCK = 'OUT_OF_STOCK',
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: ProductCategory;
  sku: string;
  status: ProductStatus;
  createdAt: Date;
  updatedAt: Date;
}
