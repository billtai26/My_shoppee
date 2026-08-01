import { Module } from '@nestjs/common'
import { AppController } from './app.controller'
import { AppService } from './app.service'
import { VoucherModule } from './modules-microservice/voucher/voucher.module'
import { PrismaModule } from './module-system/prisma/prisma.module'

@Module({
  imports: [VoucherModule, PrismaModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
