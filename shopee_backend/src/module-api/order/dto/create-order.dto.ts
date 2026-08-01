import { IsOptional, IsString, MinLength } from 'class-validator'

export class CreateOrderDto {
  @IsString()
  @MinLength(10)
  shippingAddress: string

  @IsOptional()
  @IsString()
  voucherCode?: string
}
