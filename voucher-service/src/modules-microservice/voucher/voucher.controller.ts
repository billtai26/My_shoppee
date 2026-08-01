import { Controller } from '@nestjs/common'
import { MessagePattern, Payload } from '@nestjs/microservices'
import { VoucherService } from './voucher.service'
import { ApplyVoucherDto, CreateVoucherDto } from './dto/voucher.dto'

@Controller()
export class VoucherController {
  constructor(private readonly voucherService: VoucherService) {}

  @MessagePattern({ cmd: 'create_voucher' })
  handleCreateVoucher(@Payload() data: CreateVoucherDto) {
    return this.voucherService.createVoucher(data)
  }

  @MessagePattern({ cmd: 'validate_voucher' })
  handleValidateVoucher(@Payload() data: ApplyVoucherDto) {
    return this.voucherService.validateAndApplyVoucher(data)
  }
}
