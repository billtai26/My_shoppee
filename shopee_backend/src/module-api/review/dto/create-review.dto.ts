import { Type } from 'class-transformer'
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator'

export class CreateReviewDto {
  @Type(() => Number)
  @IsNumber({}, { message: 'orderId phải là kiểu số (number)' })
  @IsNotEmpty({ message: 'orderId không được để trống' })
  orderId: number

  @Type(() => Number)
  @IsNumber({}, { message: 'productId phải là kiểu số (number)' })
  @IsNotEmpty({ message: 'productId không được để trống' })
  productId: number

  @Type(() => Number)
  @IsNumber({}, { message: 'rating phải là kiểu số (number)' })
  @Min(1, { message: 'Đánh giá tối thiểu là 1 sao' })
  @Max(5, { message: 'Đánh giá tối đa là 5 sao' })
  rating: number

  @IsString({ message: 'Bình luận phải là chuỗi văn bản' })
  @IsOptional()
  comment?: string
}
