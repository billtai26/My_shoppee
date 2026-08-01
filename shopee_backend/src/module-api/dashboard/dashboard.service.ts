import { Injectable } from '@nestjs/common'
import { PrismaService } from 'src/module-system/prisma/prisma.service'

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary(userId: number | string, role: string) {
    const numericUserId = Number(userId)

    const orderWhere =
      role === 'seller' || role === 'admin' ? {} : { user_id: numericUserId }
    const reviewWhere =
      role === 'seller' || role === 'admin' ? {} : { user_id: numericUserId }

    const [orders, reviews, unreadNotifications, recentOrders, recentReviews] =
      await Promise.all([
        this.prisma.orders.findMany({
          where: orderWhere,
          select: { status: true, final_price: true },
          orderBy: { created_at: 'desc' },
        }),
        this.prisma.reviews.findMany({
          where: reviewWhere,
          select: { rating: true },
          orderBy: { created_at: 'desc' },
        }),
        this.prisma.notifications.count({
          where: { user_id: numericUserId, is_read: false },
        }),
        this.prisma.orders.findMany({
          where: orderWhere,
          take: 5,
          orderBy: { created_at: 'desc' },
          include: { order_items: true, vouchers: true },
        }),
        this.prisma.reviews.findMany({
          where: reviewWhere,
          take: 5,
          orderBy: { created_at: 'desc' },
          include: {
            products: true,
            users: {
              select: {
                id: true,
                full_name: true,
                email: true,
              },
            },
          },
        }),
      ])

    const pendingOrders = orders.filter(
      (order) => order.status === 'pending',
    ).length
    const deliveredOrders = orders.filter(
      (order) => order.status === 'delivered',
    ).length
    const totalRevenue = orders
      .filter((order) => order.status === 'delivered')
      .reduce((sum, order) => sum + Number(order.final_price), 0)

    const averageRating =
      reviews.length > 0
        ? reviews.reduce((sum, review) => sum + (review.rating ?? 0), 0) /
          reviews.length
        : 0

    return {
      role,
      totals: {
        orders: orders.length,
        pendingOrders,
        deliveredOrders,
        totalRevenue,
        reviews: reviews.length,
        averageRating: Number(averageRating.toFixed(1)),
        unreadNotifications,
      },
      recentOrders,
      recentReviews,
    }
  }
}
