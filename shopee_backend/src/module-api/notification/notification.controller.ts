import {
  Controller,
  Get,
  Patch,
  Param,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common'
import { User } from 'src/common/decorators/user.decorator'
import { AuthGuard } from 'src/common/guard/auth.guard'
import { NotificationService } from './notification.service'

@Controller('notifications')
@UseGuards(AuthGuard)
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get('me')
  findMine(@User('id') userId: number) {
    return this.notificationService.findMine(userId)
  }

  @Get('unread-count')
  getUnreadCount(@User('id') userId: number) {
    return this.notificationService.getUnreadCount(userId)
  }

  @Patch(':id/read')
  markAsRead(
    @User('id') userId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.notificationService.markAsRead(userId, id)
  }

  @Patch('read-all')
  markAllAsRead(@User('id') userId: number) {
    return this.notificationService.markAllAsRead(userId)
  }
}
