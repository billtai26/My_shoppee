import { Injectable } from '@nestjs/common'
import { ApplyVoucherDto, CreateVoucherDto } from './dto/voucher.dto'
import { PrismaService } from 'src/module-system/prisma/prisma.service'

@Injectable()
export class VoucherService {
  constructor(private prisma: PrismaService) {}

  async createVoucher(dto: CreateVoucherDto) {
    const exist = await this.prisma.vouchers.findUnique({
      where: { code: dto.code },
    })
    if (exist) {
      return { success: false, message: 'Mã Voucher đã tồn tại!' }
    }

    const voucher = await this.prisma.vouchers.create({
      data: {
        code: dto.code,
        shop_id: dto.shop_id || null,
        type: dto.type,
        value: dto.value,
        min_order_value: dto.min_order_value || 0,
        usage_limit: dto.usage_limit || 10,
        expiry_date: new Date(dto.expiry_date),
      },
    })

    return { success: true, data: voucher }
  }

  async validateAndApplyVoucher(dto: ApplyVoucherDto) {
    const voucher = await this.prisma.vouchers.findUnique({
      where: { code: dto.code },
    })

    if (!voucher) {
      return { success: false, message: 'Mã giảm giá không tồn tại!' }
    }

    const now = new Date()
    if (now > new Date(voucher.expiry_date)) {
      return { success: false, message: 'Mã giảm giá đã hết hạn!' }
    }

    if (voucher.usage_limit <= 0) {
      return { success: false, message: 'Mã giảm giá đã hết lượt sử dụng!' }
    }

    if (dto.order_amount < Number(voucher.min_order_value)) {
      return {
        success: false,
        message: `Đơn hàng tối thiểu phải từ ${Number(voucher.min_order_value)}đ!`,
      }
    }

    if (voucher.shop_id && dto.shop_id && voucher.shop_id !== dto.shop_id) {
      return { success: false, message: 'Voucher không áp dụng cho Shop này!' }
    }

    let discountAmount = 0
    if (voucher.type === 'fixed') {
      discountAmount = Number(voucher.value)
    } else if (voucher.type === 'percentage') {
      discountAmount = (dto.order_amount * Number(voucher.value)) / 100
    }

    const finalAmount = Math.max(0, dto.order_amount - discountAmount)

    return {
      success: true,
      voucher_id: voucher.id,
      code: voucher.code,
      discount_value: discountAmount,
      final_amount: finalAmount,
    }
  }
}
