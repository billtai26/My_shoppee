import { Global, Inject, Module } from '@nestjs/common'
import { ClientProxy, ClientsModule, Transport } from '@nestjs/microservices'
import { RABBITMQ_URL } from 'src/common/constant/app.constant'
import { VOUCHER_SERVICE } from 'src/common/constant/rabbitmq.constant'

@Global()
@Module({
  imports: [
    ClientsModule.register([
      {
        name: VOUCHER_SERVICE,
        transport: Transport.RMQ,
        options: {
          urls: [RABBITMQ_URL!],
          queue: 'voucher_queue',
          queueOptions: {
            durable: true,
          },
          socketOptions: {
            connectionOptions: {
              clientProperties: {
                connection_name: 'voucher-send',
              },
            },
          },
        },
      },
    ]),
  ],
  exports: [ClientsModule],
})
export class RabbitMqModule {
  constructor(@Inject('VOUCHER-SERVICE') private client: ClientProxy) {}
  async onModuleInit() {
    try {
      await this.client.connect()
      console.log('[RABBITMQ] Connected successfully!')
    } catch (error) {
      console.log({ RabbitMqModule: error })
    }
  }
}
