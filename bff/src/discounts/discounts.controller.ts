import { Controller, Get, Param } from '@nestjs/common';
import { DiscountsService } from './discounts.service';
import type { Discount } from './discount.entity';

@Controller('discounts')
export class DiscountsController {
  constructor(private readonly discountsService: DiscountsService) {}

  @Get()
  findAll(): Discount[] {
    return this.discountsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Discount {
    return this.discountsService.findOne(id);
  }
}
