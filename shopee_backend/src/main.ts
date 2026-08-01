import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import { ValidationPipe } from '@nestjs/common'
import { PORT } from './common/constant/app.constant'
import cookieParser from 'cookie-parser'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)

  app.setGlobalPrefix('api')
  app.useGlobalPipes(new ValidationPipe())
  app.use(cookieParser())
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }))

  // Cấu hình Swagger UI
  const config = new DocumentBuilder()
    .setTitle('My Shopee Microservices API Document')
    .setDescription(
      'Tài liệu hướng dẫn & kiểm thử API cho hệ thống My Shopee Backend',
    )
    .setVersion('1.0.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        description: 'Nhập Access Token (JWT) vào đây để xác thực',
        in: 'header',
      },
      'bearer', // Security scheme name sử dụng trong @ApiBearerAuth('bearer')
    )
    .build()

  const document = SwaggerModule.createDocument(app, config)
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true, // Giữ trạng thái đăng nhập token sau khi refresh trang
    },
  })

  await app.listen(PORT as string, () => {
    console.log(`BE start successfully at http://localhost:${PORT}`)
    console.log(
      `📖 Swagger Documentation available at: http://localhost:${PORT}/api/docs`,
    )
  })
}
bootstrap()
