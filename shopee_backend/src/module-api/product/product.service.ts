import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common'
import { PrismaService } from 'src/module-system/prisma/prisma.service'
import {
  CreateProductDto,
  CreateShopDto,
  FilterProductDto,
} from './dto/product.dto'
import { buildQueryPrismaHelper } from 'src/common/helpers/build-query-prisma.helper'

@Injectable()
export class ProductService {
  constructor(private prisma: PrismaService) {}

  async createShop(userId: number, createShopDto: CreateShopDto) {
    if (!userId) {
      throw new UnauthorizedException('Không xác định được ID người dùng!')
    }

    const existShop = await this.prisma.shops.findFirst({
      where: { user_id: userId },
    })
    if (existShop) {
      throw new BadRequestException('Tài khoản này đã đăng ký Shop rồi!')
    }

    const result = this.prisma.shops.create({
      data: {
        user_id: userId,
        shop_name: createShopDto.shop_name,
        description: createShopDto.description,
      },
    })

    return {
      result,
      message: 'Tạo shop thành công',
    }
  }

  async createProduct(userId: number, createProductDto: CreateProductDto) {
    const shop = await this.prisma.shops.findFirst({
      where: {
        user_id: userId,
      },
    })
    if (!shop) {
      throw new NotFoundException('Bạn chưa mở Shop!')
    }

    return this.prisma.$transaction(async (tx) => {
      const product = await tx.products.create({
        data: {
          shop_id: shop.id,
          category_id: createProductDto.category_id,
          name: createProductDto.name,
          description: createProductDto.description,
        },
      })

      await tx.product_variants.createMany({
        data: createProductDto.variants.map((v) => ({
          ...v,
          product_id: product.id,
        })),
      })

      return tx.products.findUnique({
        where: {
          id: product.id,
        },
        include: {
          product_variants: true,
        },
      })
    })
  }

  async searchProducts(query: FilterProductDto) {
    const { skip, take, page, limit, whereKeyWord } = buildQueryPrismaHelper({
      ...query,
      searchFields: ['name', 'description'],
    })

    const minPrice = query.min_price ? Number(query.min_price) : undefined
    const maxPrice = query.max_price ? Number(query.max_price) : undefined

    const whereCondition: any = {
      ...whereKeyWord,
      ...(query.category_id && { category_id: Number(query.category_id) }),
      ...(minPrice || maxPrice
        ? {
            product_variants: {
              some: {
                price: {
                  ...(minPrice && { gte: minPrice }),
                  ...(maxPrice && { lte: maxPrice }),
                },
              },
            },
          }
        : {}),
    }

    const [items, total] = await Promise.all([
      this.prisma.products.findMany({
        where: whereCondition,
        include: {
          product_variants:
            minPrice || maxPrice
              ? {
                  where: {
                    price: {
                      ...(minPrice && { gte: minPrice }),
                      ...(maxPrice && { lte: maxPrice }),
                    },
                  },
                }
              : true,
          shops: true,
        },
        skip,
        take,
        orderBy: {
          id: 'asc',
        },
      }),
      this.prisma.products.count({ where: whereCondition }),
    ])

    return {
      items,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    }
  }
}
