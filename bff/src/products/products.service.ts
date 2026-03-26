import { Injectable, NotFoundException } from '@nestjs/common';
import { Product } from './product.entity';

@Injectable()
export class ProductsService {
  private readonly products: Map<string, Product> = new Map();

  constructor() {
    this.seed();
  }

  private seed(): void {
    const seedData: Product[] = [
      {
        id: 'prod-1',
        name: 'Apple iPhone 15 Case',
        description: 'Slim protective case compatible with iPhone 15, MagSafe compatible.',
        price: 1299,
        stock: 50,
        reservedStock: 0,
      },
      {
        id: 'prod-2',
        name: 'USB-C Charging Cable',
        description: '2m braided USB-C to USB-C fast-charging cable, 100W.',
        price: 849,
        stock: 100,
        reservedStock: 0,
      },
      {
        id: 'prod-3',
        name: 'Wireless Earbuds',
        description: 'True wireless earbuds with active noise cancellation and 24h battery.',
        price: 3499,
        stock: 20,
        reservedStock: 0,
      },
      {
        id: 'prod-4',
        name: 'Screen Protector',
        description: 'Tempered glass screen protector, 9H hardness, universal 6.1" fit.',
        price: 699,
        stock: 75,
        reservedStock: 0,
      },
      {
        id: 'prod-5',
        name: 'Portable Power Bank',
        description: '20,000mAh power bank with dual USB-C output and LED indicator.',
        price: 2999,
        stock: 15,
        reservedStock: 0,
      },
      {
        id: 'prod-6',
        name: 'Laptop Stand',
        description: 'Adjustable aluminium laptop stand, compatible with 11"–17" laptops.',
        price: 1999,
        stock: 8,
        reservedStock: 0,
      },
    ];

    for (const product of seedData) {
      this.products.set(product.id, product);
    }
  }

  findAll(): Product[] {
    return Array.from(this.products.values());
  }

  findOne(id: string): Product {
    const product = this.products.get(id);
    if (!product) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    return product;
  }

  reserveStock(productId: string, quantity: number): void {
    const product = this.findOne(productId);
    product.reservedStock += quantity;
  }

  releaseReservation(productId: string, quantity: number): void {
    const product = this.products.get(productId);
    if (product) {
      product.reservedStock = Math.max(0, product.reservedStock - quantity);
    }
  }

  commitStock(productId: string, quantity: number): void {
    const product = this.findOne(productId);
    product.stock -= quantity;
    product.reservedStock = Math.max(0, product.reservedStock - quantity);
  }

  availableStock(productId: string): number {
    const product = this.findOne(productId);
    return product.stock - product.reservedStock;
  }
}
