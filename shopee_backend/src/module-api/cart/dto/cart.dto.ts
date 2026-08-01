import { IsNotEmpty, IsNumber, Min } from 'class-validator'

export class AddToCartDto {
  @IsNumber()
  @IsNotEmpty()
  variant_id: number

  @IsNumber()
  @Min(1)
  quantity: number
}

export class UpdateCartItemDto {
  @IsNumber()
  @IsNotEmpty()
  cart_item_id: number

  @IsNumber()
  @Min(1)
  quantity: number
}
