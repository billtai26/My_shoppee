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
import { CreateReviewDto } from './dto/create-review.dto'
import { ReviewService } from './review.service'

@Controller('reviews')
@UseGuards(AuthGuard)
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Post()
  create(@User('id') userId: number, @Body() body: CreateReviewDto) {
    return this.reviewService.create(userId, body)
  }

  @Get('me')
  findMine(@User('id') userId: number) {
    return this.reviewService.findMine(userId)
  }

  @Get('product/:productId')
  findByProduct(@Param('productId', ParseIntPipe) productId: number) {
    return this.reviewService.findByProduct(productId)
  }
}
