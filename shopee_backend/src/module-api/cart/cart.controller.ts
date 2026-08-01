import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Put,
  Delete,
  Param,
  ParseIntPipe,
} from '@nestjs/common'
import { CartService } from './cart.service'
import { AuthGuard } from 'src/common/guard/auth.guard'
import { User } from 'src/common/decorators/user.decorator'
import { AddToCartDto, UpdateCartItemDto } from './dto/cart.dto'
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'

@ApiTags('Cart API')
@ApiBearerAuth('bearer')
@Controller('cart')
@UseGuards(AuthGuard)
export class CartController {
  constructor(private cartService: CartService) {}

  @Post('add')
  addToCart(@User() user: any, @Body() dto: AddToCartDto) {
    return this.cartService.addToCart(user.id, dto)
  }

  @Put('update')
  updateCartItem(@User() user: any, @Body() dto: UpdateCartItemDto) {
    return this.cartService.updateCartItem(user.id, dto)
  }

  @Delete('item/:id')
  removeCartItem(
    @User() user: any,
    @Param('id', ParseIntPipe) cartItemId: number,
  ) {
    return this.cartService.removeCartItem(user.id, cartItemId)
  }

  @Get()
  getCart(@User() user: any) {
    return this.cartService.getCartGroupedByShop(user.id)
  }
}
