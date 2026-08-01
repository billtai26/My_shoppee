import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { PrismaService } from 'src/module-system/prisma/prisma.service'
import { AddToCartDto, UpdateCartItemDto } from './dto/cart.dto'

@Injectable()
export class CartService {
  constructor(private prisma: PrismaService) {}

  async addToCart(userId: number, dto: AddToCartDto) {
    const variant = await this.prisma.product_variants.findUnique({
      where: { id: dto.variant_id },
    })
    if (!variant) {
      throw new NotFoundException('Biến thể sản phẩm không tồn tại!')
    }

    let cart = await this.prisma.carts.findUnique({
      where: { user_id: userId },
    })
    if (!cart) {
      cart = await this.prisma.carts.create({
        data: { user_id: userId },
      })
    }

    const existItem = await this.prisma.cart_items.findFirst({
      where: {
        cart_id: cart.id,
        variant_id: dto.variant_id,
        deleted_at: null,
      },
    })

    const totalQuantity = (existItem?.quantity || 0) + dto.quantity

    if (variant.stock < totalQuantity) {
      throw new BadRequestException(
        `Số lượng tồn kho không đủ! (Kho hiện còn ${variant.stock} sản phẩm, giỏ hàng đã có ${existItem?.quantity || 0})`,
      )
    }

    if (existItem) {
      return this.prisma.cart_items.update({
        where: {
          id: existItem.id,
        },
        data: {
          quantity: existItem.quantity + dto.quantity,
        },
      })
    }

    return this.prisma.cart_items.create({
      data: {
        cart_id: cart.id,
        variant_id: dto.variant_id,
        quantity: dto.quantity,
      },
    })
  }

  async getCartGroupedByShop(userId: number) {
    const cart = await this.prisma.carts.findUnique({
      where: { user_id: userId },
      include: {
        cart_items: {
          where: {
            deleted_at: null,
          },
          include: {
            product_variants: {
              include: {
                products: {
                  include: {
                    shops: true,
                  },
                },
              },
            },
          },
        },
      },
    })

    if (!cart) {
      return {
        shops: [],
      }
    }

    const grouped = cart.cart_items.reduce((acc, item) => {
      const shop = item.product_variants.products.shops
      if (!acc[shop.id]) {
        acc[shop.id] = {
          shop_id: shop.id,
          shop_name: shop.shop_name,
          items: [],
        }
      }
      acc[shop.id].items.push({
        cart_item_id: item.id,
        variant_id: item.variant_id,
        product_name: item.product_variants.products.name,
        color: item.product_variants.color,
        size: item.product_variants.size,
        price: item.product_variants.price,
        quantity: item.quantity,
        stock: item.product_variants.stock,
      })
      return acc
    }, {})

    return {
      shops: Object.values(grouped),
    }
  }

  async updateCartItem(userId: number, dto: UpdateCartItemDto) {
    const cartItem = await this.prisma.cart_items.findFirst({
      where: {
        id: dto.cart_item_id,
        deleted_at: null,
      },
      include: {
        carts: true,
        product_variants: true,
      },
    })

    if (!cartItem) {
      throw new NotFoundException('Sản phẩm không tồn tại trong giỏ hàng!')
    }

    if (Number(cartItem.carts.user_id) !== Number(userId)) {
      throw new ForbiddenException('Bạn không có quyền chỉnh sửa giỏ hàng này!')
    }

    if (cartItem.product_variants.stock < dto.quantity) {
      throw new BadRequestException(
        `Số lượng không đủ! Trong kho còn lại ${cartItem.product_variants.stock} sản phẩm!`,
      )
    }

    return this.prisma.cart_items.update({
      where: {
        id: dto.cart_item_id,
      },
      data: {
        quantity: dto.quantity,
      },
    })
  }

  async removeCartItem(userId: number, cartItemId: number) {
    const cartItem = await this.prisma.cart_items.findFirst({
      where: {
        id: cartItemId,
        deleted_at: null,
      },
      include: {
        carts: true,
      },
    })

    if (!cartItem) {
      throw new NotFoundException(
        'Sản phẩm không tồn tại trong giỏ hàng hoặc đã bị xóa!',
      )
    }

    if (Number(cartItem.carts.user_id) !== Number(userId)) {
      throw new ForbiddenException('Bạn không có quyền xóa sản phẩm này!')
    }

    await this.prisma.cart_items.update({
      where: {
        id: cartItemId,
      },
      data: {
        deleted_at: new Date(),
      },
    })

    return {
      message: 'Đã xóa sản phẩm khỏi giỏ hàng thành công!',
    }
  }
}
