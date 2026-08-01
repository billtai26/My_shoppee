import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { PrismaService } from 'src/module-system/prisma/prisma.service'
import { CreateReviewDto } from './dto/create-review.dto'

@Injectable()
export class ReviewService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, body: CreateReviewDto) {
    const numericUserId = Number(userId)
    const orderId = Number(body.orderId)
    const productId = Number(body.productId)

    const order = await this.prisma.orders.findFirst({
      where: { id: orderId, user_id: numericUserId },
      include: {
        order_items: {
          include: {
            product_variants: true,
          },
        },
      },
    })

    if (!order) {
      throw new NotFoundException('Đơn hàng không tồn tại')
    }

    if (order.status !== 'delivered') {
      throw new BadRequestException('Bạn chỉ có thể đánh giá đơn hàng đã giao')
    }

    const hasMatchingItem = order.order_items.some(
      (item) => item.product_variants.product_id === productId,
    )

    if (!hasMatchingItem) {
      throw new BadRequestException('Sản phẩm này không nằm trong đơn hàng')
    }

    const existingReview = await this.prisma.reviews.findFirst({
      where: {
        user_id: numericUserId,
        order_id: orderId,
        product_id: productId,
      },
    })

    if (existingReview) {
      throw new BadRequestException('Bạn đã đánh giá sản phẩm này rồi')
    }

    const review = await this.prisma.reviews.create({
      data: {
        user_id: numericUserId,
        product_id: productId,
        order_id: orderId,
        rating: body.rating,
        comment: body.comment,
      },
    })

    await this.updateProductAverageRating(productId)

    return review
  }

  async findMine(userId: number) {
    return this.prisma.reviews.findMany({
      where: { user_id: Number(userId) },
      include: {
        products: true,
        orders: true,
      },
      orderBy: { created_at: 'desc' },
    })
  }

  async findByProduct(productId: number) {
    return this.prisma.reviews.findMany({
      where: { product_id: Number(productId) },
      include: {
        users: {
          select: {
            id: true,
            full_name: true,
            email: true,
          },
        },
      },
      orderBy: { created_at: 'desc' },
    })
  }

  private async updateProductAverageRating(productId: number) {
    const reviews = await this.prisma.reviews.findMany({
      where: { product_id: Number(productId) },
      select: { rating: true },
    })

    const average =
      reviews.length > 0
        ? reviews.reduce((sum, item) => sum + (item.rating ?? 0), 0) /
          reviews.length
        : 0

    await this.prisma.products.update({
      where: { id: Number(productId) },
      data: {
        average_rating: Number(average.toFixed(1)),
      },
    })
  }
}
