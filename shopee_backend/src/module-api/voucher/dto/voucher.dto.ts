import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator'

export class CreateVoucherDto {
  @IsString()
  @IsNotEmpty()
  code: string

  @IsEnum(['fixed', 'percentage'])
  type: 'fixed' | 'percentage'

  @IsOptional()
  @IsNumber()
  shop_id?: number

  @IsNumber()
  @Min(0)
  value: number

  @IsOptional()
  @IsNumber()
  @Min(0)
  min_order_value?: number

  @IsOptional()
  @IsNumber()
  @Min(1)
  usage_limit?: number

  @IsString()
  @IsNotEmpty()
  expiry_date: string
}

export class ApplyVoucherDto {
  @IsString()
  @IsNotEmpty()
  code: string

  @IsNumber()
  @Min(0)
  order_amount: number

  @IsOptional()
  @IsNumber()
  shop_id?: number
}
