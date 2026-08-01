import { Body, Controller, Post, Req, Res } from '@nestjs/common'
import { AuthService } from './auth.service'
import { Public } from 'src/common/decorators/public.decorator'
import { LoginDto, RegisterDto } from './dto/auth.dto'
import type { Request, Response } from 'express'
import { ApiTags } from '@nestjs/swagger'

@ApiTags('Authentication API')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Public()
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto)
  }

  @Public()
  @Post('login')
  login(@Body() dto: LoginDto, @Res() res: Response) {
    return this.authService.login(dto, res)
  }

  @Public()
  @Post('refresh-token')
  refreshToken(@Req() req: Request, @Res() res: Response) {
    return this.authService.refreshToken(req, res)
  }
}
