import { Module } from '@nestjs/common'
import { VoucherController } from './voucher.controller'
import { RabbitMqModule } from 'src/module-system/rabbit-mq/rabbit-mq.module'

@Module({
  imports: [RabbitMqModule],
  controllers: [VoucherController],
})
export class VoucherModule {}
