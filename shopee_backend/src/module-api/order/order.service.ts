import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { PrismaService } from 'src/module-system/prisma/prisma.service'
import { EmailService } from 'src/module-system/email/email.service'
import { CreateOrderDto } from './dto/create-order.dto'

type CartItemSnapshot = {
  id: number
  quantity: number
  variant_id: number
  product_variants: {
    id: number
    price: any
    stock: number
    sku: string
    product_id: number
  }
}

@Injectable()
export class OrderService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly emailService: EmailService,
  ) {}

  async create(userId: number, body: CreateOrderDto) {
    const numericUserId = Number(userId)
    const user = await this.prisma.users.findUnique({
      where: { id: numericUserId },
    })

    if (!user) {
      throw new NotFoundException('Người dùng không tồn tại')
    }

    const order = await this.prisma.$transaction(async (tx) => {
      const cart = await tx.carts.findUnique({
        where: { user_id: numericUserId },
        include: {
          cart_items: {
            include: {
              product_variants: true,
            },
          },
        },
      })

      if (!cart || cart.cart_items.length === 0) {
        throw new BadRequestException('Giỏ hàng trống')
      }

      const cartItems = cart.cart_items as unknown as CartItemSnapshot[]

      for (const item of cartItems) {
        if (item.product_variants.stock < item.quantity) {
          throw new BadRequestException(
            `Sản phẩm ${item.product_variants.sku} không đủ tồn kho`,
          )
        }
      }

      let voucher: {
        id: number
        type: string
        value: any
        usage_limit: number
        expiry_date: Date
      } | null = null

      if (body.voucherCode) {
        voucher = await tx.vouchers.findUnique({
          where: { code: body.voucherCode },
        })

        if (!voucher) {
          throw new NotFoundException('Voucher không tồn tại')
        }

        if (new Date(voucher.expiry_date) < new Date()) {
          throw new BadRequestException('Voucher đã hết hạn')
        }
      }

      const totalPrice = cartItems.reduce((sum, item) => {
        return sum + Number(item.product_variants.price) * item.quantity
      }, 0)

      let finalPrice = totalPrice

      if (voucher) {
        finalPrice = this.applyVoucher(
          totalPrice,
          voucher.type,
          Number(voucher.value),
        )
      }

      const newOrder = await tx.orders.create({
        data: {
          user_id: numericUserId,
          voucher_id: voucher?.id,
          total_price: totalPrice,
          final_price: finalPrice,
          status: 'pending',
          shipping_address: body.shippingAddress,
          order_items: {
            create: cartItems.map((item) => ({
              variant_id: item.variant_id,
              quantity: item.quantity,
              price: Number(item.product_variants.price),
            })),
          },
        },
        include: {
          vouchers: true,
          order_items: {
            include: {
              product_variants: {
                select: {
                  id: true,
                  product_id: true,
                  sku: true,
                  color: true,
                  size: true,
                  price: true,
                },
              },
            },
          },
        },
      })

      for (const item of cartItems) {
        await tx.product_variants.update({
          where: { id: item.variant_id },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        })
      }

      await tx.cart_items.deleteMany({
        where: { cart_id: cart.id },
      })

      await tx.notifications.create({
        data: {
          user_id: numericUserId,
          title: 'Đơn hàng đã được tạo',
          content: `Đơn hàng của bạn đã được tạo thành công với mã #${newOrder.id}`,
          is_read: false,
        },
      })

      return newOrder
    })

    await this.emailService.sendOrderConfirmationEmail({
      to: user.email,
      fullName: user.full_name || '',
      orderId: String(order.id),
      totalPrice: Number(order.total_price),
      finalPrice: Number(order.final_price),
      shippingAddress: order.shipping_address,
    })

    return order
  }

  async findMine(userId: number) {
    return this.prisma.orders.findMany({
      where: { user_id: Number(userId) },
      include: {
        order_items: true,
        vouchers: true,
      },
      orderBy: { created_at: 'desc' },
    })
  }

  async findOne(userId: number, orderId: number) {
    const order = await this.prisma.orders.findFirst({
      where: {
        id: Number(orderId),
        user_id: Number(userId),
      },
      include: {
        order_items: true,
        vouchers: true,
        reviews: true,
      },
    })

    if (!order) {
      throw new NotFoundException('Đơn hàng không tồn tại')
    }

    return order
  }

  private applyVoucher(totalPrice: number, type: string, value: number) {
    if (type === 'percentage') {
      const discount = (totalPrice * value) / 100
      return Math.max(totalPrice - discount, 0)
    }

    return Math.max(totalPrice - value, 0)
  }
}
