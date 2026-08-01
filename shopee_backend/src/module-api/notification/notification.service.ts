import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from 'src/module-system/prisma/prisma.service'

@Injectable()
export class NotificationService {
  constructor(private readonly prisma: PrismaService) {}

  async findMine(userId: number) {
    return this.prisma.notifications.findMany({
      where: { user_id: Number(userId) },
      orderBy: { created_at: 'desc' },
    })
  }

  async getUnreadCount(userId: number) {
    const count = await this.prisma.notifications.count({
      where: { user_id: Number(userId), is_read: false },
    })

    return { unreadCount: count }
  }

  async markAsRead(userId: number, notificationId: number) {
    const notification = await this.prisma.notifications.findFirst({
      where: { id: Number(notificationId), user_id: Number(userId) },
    })

    if (!notification) {
      throw new NotFoundException('Thông báo không tồn tại')
    }

    return this.prisma.notifications.update({
      where: { id: Number(notificationId) },
      data: { is_read: true },
    })
  }

  async markAllAsRead(userId: number) {
    return this.prisma.notifications.updateMany({
      where: { user_id: Number(userId), is_read: false },
      data: { is_read: true },
    })
  }
}
