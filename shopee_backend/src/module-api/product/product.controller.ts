import { Controller, Get, Post, Body, UseGuards, Query } from '@nestjs/common'
import { ProductService } from './product.service'
import { AuthGuard } from 'src/common/guard/auth.guard'
import { RoleGuard } from 'src/common/guard/role.guard'
import { Roles } from 'src/common/decorators/role.decorator'
import { User } from 'src/common/decorators/user.decorator'
import {
  CreateProductDto,
  CreateShopDto,
  FilterProductDto,
} from './dto/product.dto'
import { Public } from 'src/common/decorators/public.decorator'

@Controller('products')
@UseGuards(AuthGuard, RoleGuard)
export class ProductController {
  constructor(private productService: ProductService) {}

  @Roles('seller')
  @Post('shop')
  createShop(@User('id') userId: number, @Body() createShopDto: CreateShopDto) {
    return this.productService.createShop(userId, createShopDto)
  }

  @Roles('seller')
  @Post()
  createProduct(
    @User('id') userId: number,
    @Body() createProductDto: CreateProductDto,
  ) {
    return this.productService.createProduct(userId, createProductDto)
  }

  @Public()
  @Get('search')
  searchProducts(@Query() query: FilterProductDto) {
    return this.productService.searchProducts(query)
  }
}
