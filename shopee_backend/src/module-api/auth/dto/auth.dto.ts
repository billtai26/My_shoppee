import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator'

export enum Role {
  BUYER = 'buyer',
  SELLER = 'seller',
  ADMIN = 'admin',
}

export class RegisterDto {
  @IsEmail()
  @IsNotEmpty()
  email: string

  @IsString()
  @MinLength(6)
  password: string

  @IsString()
  @IsNotEmpty()
  full_name: string

  @IsEnum(Role)
  @IsOptional()
  @IsString()
  role?: Role = Role.BUYER
}

export class LoginDto {
  @IsEmail()
  email: string

  @IsString()
  password: string
}
