import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  ValidationPipe,
  UsePipes,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto, UpdateProductDto } from './product.dto';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  findAll() {
    const products = this.productsService.findAll();
    return {
      success: true,
      count: products.length,
      data: products,
    };
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    const product = this.productsService.findOne(id);
    return { success: true, data: product };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  create(@Body() dto: CreateProductDto) {
    const product = this.productsService.create(dto);
    return {
      success: true,
      message: 'Product created successfully',
      data: product,
    };
  }

  @Put(':id')
  @UsePipes(new ValidationPipe({ whitelist: true, skipMissingProperties: true }))
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateProductDto) {
    const product = this.productsService.update(id, dto);
    return {
      success: true,
      message: 'Product updated successfully',
      data: product,
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return { success: true, ...this.productsService.remove(id) };
  }

  // Internal endpoint consumed by the Order Service
  @Post(':id/reserve')
  @HttpCode(HttpStatus.OK)
  reserveStock(@Param('id', ParseUUIDPipe) id: string, @Body('quantity') quantity: number) {
    const product = this.productsService.reserveStock(id, quantity);
    return { success: true, data: product };
  }

  @Post(':id/release')
  @HttpCode(HttpStatus.OK)
  releaseStock(@Param('id', ParseUUIDPipe) id: string, @Body('quantity') quantity: number) {
    const product = this.productsService.releaseStock(id, quantity);
    return { success: true, data: product };
  }
}
