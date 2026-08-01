import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import { ValidationPipe } from '@nestjs/common'
import { PORT } from './common/constant/app.constant'
import cookieParser from 'cookie-parser'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)

  app.setGlobalPrefix('api')
  app.useGlobalPipes(new ValidationPipe())
  app.use(cookieParser())

  await app.listen(PORT as string, () => {
    console.log(`BE start successfully at http://localhost:${PORT}`)
  })
}
bootstrap()
