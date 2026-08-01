import { Type } from 'class-transformer'
import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator'

export class VariantDto {
  @IsString()
  sku: string

  @IsOptional()
  @IsString()
  color?: string

  @IsOptional()
  @IsString()
  size?: string

  @IsNumber()
  price: number

  @IsNumber()
  stock: number
}

export class CreateShopDto {
  @IsString()
  @IsNotEmpty()
  shop_name: string

  @IsOptional()
  @IsString()
  description?: string
}

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  name: string

  @IsOptional()
  @IsString()
  description?: string

  @IsNumber()
  category_id: number

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VariantDto)
  variants: VariantDto[]
}

export class FilterProductDto {
  @IsOptional()
  @IsString()
  keyword?: string

  @IsOptional()
  @Type(() => Number)
  category_id?: number

  @IsOptional()
  @Type(() => Number)
  min_price?: number

  @IsOptional()
  @Type(() => Number)
  max_price?: number

  @IsOptional()
  @Type(() => Number)
  page?: number

  @IsOptional()
  @Type(() => Number)
  limit?: number
}
