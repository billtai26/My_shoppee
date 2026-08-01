import { Controller, Get, UseGuards } from '@nestjs/common'
import { AuthGuard } from 'src/common/guard/auth.guard'
import { DashboardService } from './dashboard.service'
import { User } from 'src/common/decorators/user.decorator'

@Controller('dashboard')
@UseGuards(AuthGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  getSummary(@User() user: { id: number; role: string }) {
    return this.dashboardService.getSummary(user.id, user.role)
  }
}
