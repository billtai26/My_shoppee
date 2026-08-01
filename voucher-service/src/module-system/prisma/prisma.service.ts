import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common'
import { PrismaClient } from './generated/prisma/client'
import { PrismaMariaDb } from '@prisma/adapter-mariadb'
import { DATABASE_URL } from 'src/common/constants/app.constant'

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    const url = new URL(DATABASE_URL as string)

    const adapter = new PrismaMariaDb({
      user: url.username,
      password: url.password,
      host: url.hostname,
      port: Number(url.port),
      database: url.pathname.substring(1),
      allowPublicKeyRetrieval: true,
      // logger: {
      //   network: (info) => {
      //     console.log('PrismaAdapterNetwork', info)
      //   },
      //   query: (info) => {
      //     console.log('PrismaAdapterQuery', info)
      //   },
      //   error: (error) => {
      //     console.error('PrismaAdapterError', error)
      //   },
      //   warning: (info) => {
      //     console.warn('PrismaAdapterWarning', info)
      //   },
      // },
    })
    super({ adapter })
  }

  async onModuleInit() {
    try {
      await this.$connect()
      await this.$queryRaw`SELECT 1+1 AS result`
      console.log(
        '✅ [PRISMA] Database connection has been established successfully.',
      )
    } catch (error) {
      console.error('❌ [PRISMA] Unable to connect to the database:', error)
    }
  }

  async onModuleDestroy() {
    await this.$disconnect()
    console.log('🔌 [PRISMA] Database disconnected.')
  }
}
