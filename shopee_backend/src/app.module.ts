import { Module } from '@nestjs/common'
import { AppController } from './app.controller'
import { AppService } from './app.service'
import { PrismaModule } from './module-system/prisma/prisma.module'
import { AuthModule } from './module-api/auth/auth.module'
import { TokenModule } from './module-system/token/token.module'
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core'
import { AuthGuard } from './common/guard/auth.guard'
import { RoleGuard } from './common/guard/role.guard'
import { ResponseInterceptor } from './common/interceptors/response-success.interceptor'
import { LoggingInterceptor } from './common/interceptors/logging.interceptor'
import { ProductModule } from './module-api/product/product.module'
import { CartModule } from './module-api/cart/cart.module'
import { RabbitMqModule } from './module-system/rabbit-mq/rabbit-mq.module'
import { VoucherModule } from './module-api/voucher/voucher.module'
import { DashboardModule } from './module-api/dashboard/dashboard.module'
import { HealthModule } from './module-api/health/health.module'
import { NotificationModule } from './module-api/notification/notification.module'
import { OrderModule } from './module-api/order/order.module'
import { ReviewModule } from './module-api/review/review.module'
import { EmailModule } from './module-system/email/email.module'

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    TokenModule,
    ProductModule,
    CartModule,
    RabbitMqModule,
    VoucherModule,
    DashboardModule,
    HealthModule,
    NotificationModule,
    OrderModule,
    ReviewModule,
    EmailModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: RoleGuard },
    { provide: APP_INTERCEPTOR, useClass: ResponseInterceptor },
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
  ],
})
export class AppModule {}
