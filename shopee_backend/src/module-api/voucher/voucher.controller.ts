import { Controller, Post, Body, Inject } from '@nestjs/common'
import { VOUCHER_SERVICE } from 'src/common/constant/rabbitmq.constant'
import { ClientProxy } from '@nestjs/microservices'
import { firstValueFrom } from 'rxjs'
import { ApplyVoucherDto, CreateVoucherDto } from './dto/voucher.dto'
import { Roles } from 'src/common/decorators/role.decorator'

@Controller('vouchers')
export class VoucherController {
  constructor(@Inject(VOUCHER_SERVICE) private voucherClient: ClientProxy) {}

  @Roles('admin', 'seller')
  @Post('create')
  async createVoucher(@Body() dto: CreateVoucherDto) {
    return await firstValueFrom(
      this.voucherClient.send({ cmd: 'create_voucher' }, dto),
    )
  }

  @Post('apply')
  async applyVoucher(@Body() dto: ApplyVoucherDto) {
    return await firstValueFrom(
      this.voucherClient.send({ cmd: 'validate_voucher' }, dto),
    )
  }
}
