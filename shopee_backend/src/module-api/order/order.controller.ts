import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common'
import { User } from 'src/common/decorators/user.decorator'
import { AuthGuard } from 'src/common/guard/auth.guard'
import { CreateOrderDto } from './dto/create-order.dto'
import { OrderService } from './order.service'

@Controller('orders')
@UseGuards(AuthGuard)
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  create(@User('id') userId: number, @Body() body: CreateOrderDto) {
    // Hoặc nếu lấy nguyên object user: @User() user: any => truyền user.id
    return this.orderService.create(userId, body)
  }

  @Get('me')
  findMine(@User('id') userId: number) {
    return this.orderService.findMine(userId)
  }

  @Get(':id')
  findOne(@User('id') userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.orderService.findOne(userId, id)
  }
}
