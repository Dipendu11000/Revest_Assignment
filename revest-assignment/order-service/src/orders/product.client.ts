import { Injectable, BadGatewayException, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';

@Injectable()
export class ProductClient {
  private readonly http: AxiosInstance;
  private readonly logger = new Logger(ProductClient.name);

  constructor() {
    this.http = axios.create({
      baseURL: process.env.PRODUCT_SERVICE_URL || 'http://localhost:3001/api/v1',
      timeout: 5000,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  async getProduct(productId: string): Promise<any> {
    try {
      const response = await this.http.get(`/products/${productId}`);
      return response.data.data;
    } catch (error) {
      this.logger.error(`Failed to fetch product ${productId}: ${error.message}`);
      if (error.response?.status === 404) {
        throw new BadGatewayException(`Product "${productId}" not found in Product Service`);
      }
      throw new BadGatewayException('Product Service is unavailable. Please try again later.');
    }
  }

  async reserveStock(productId: string, quantity: number): Promise<any> {
    try {
      const response = await this.http.post(`/products/${productId}/reserve`, { quantity });
      return response.data.data;
    } catch (error) {
      this.logger.error(`Failed to reserve stock for ${productId}: ${error.message}`);
      const message = error.response?.data?.message || 'Stock reservation failed';
      throw new BadGatewayException(message);
    }
  }

  async releaseStock(productId: string, quantity: number): Promise<void> {
    try {
      await this.http.post(`/products/${productId}/release`, { quantity });
    } catch (error) {
      // Log but don't fail the cancel flow if release call fails
      this.logger.error(`Failed to release stock for ${productId}: ${error.message}`);
    }
  }
}
