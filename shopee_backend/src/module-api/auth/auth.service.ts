import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import { PrismaService } from 'src/module-system/prisma/prisma.service'
import { LoginDto, RegisterDto } from './dto/auth.dto'
import bcrypt from 'bcrypt'
import { Request, Response } from 'express'
import { TokenService } from 'src/module-system/token/token.service'

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private tokenService: TokenService,
  ) {}

  async register(dto: RegisterDto) {
    const exist = await this.prisma.users.findUnique({
      where: {
        email: dto.email,
      },
    })

    if (exist) {
      throw new BadRequestException('Email đã tồn tại!')
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10)
    const user = await this.prisma.users.create({
      data: {
        email: dto.email,
        password: hashedPassword,
        full_name: dto.full_name,
        role: dto.role || 'buyer',
      },
    })

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...userWithoutPassword } = user
    return userWithoutPassword
  }

  async login(dto: LoginDto, res: Response) {
    const user = await this.prisma.users.findUnique({
      where: {
        email: dto.email,
      },
    })
    if (!user) {
      throw new UnauthorizedException('Email hoặc mật khẩu không tồn tại!')
    }

    const isMatch = bcrypt.compareSync(dto.password, user.password)
    if (!isMatch) {
      throw new UnauthorizedException('Email hoặc mật khẩu không tồn tại!')
    }

    const accessToken = this.tokenService.createAccessToken(user.id)
    const refreshToken = this.tokenService.createRefreshToken(user.id)

    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 60 * 60 * 1000,
    })

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })

    return res.send({
      message: 'Đăng nhập thành công',
      data: true,
    })
  }

  async refreshToken(req: Request, res: Response) {
    const { refreshToken, accessToken } = req.cookies || {}

    if (!refreshToken) {
      throw new UnauthorizedException(
        'Refresh token không tồn tại, vui lòng đăng nhập lại',
      )
    }

    if (!accessToken) {
      throw new UnauthorizedException(
        'Access token không tồn tại, vui lòng đăng nhập lại',
      )
    }

    let decodeAccessToken: any
    let decodeRefreshToken: any

    try {
      decodeAccessToken = this.tokenService.verifyAccessToken(accessToken, {
        ignoreExpiration: true,
      })

      decodeRefreshToken = this.tokenService.verifyRefreshToken(refreshToken)
    } catch {
      throw new UnauthorizedException(
        'Token không hợp lệ hoặc đã hết hạn, vui lòng đăng nhập lại',
      )
    }

    if (decodeAccessToken?.userId !== decodeRefreshToken?.userId) {
      throw new UnauthorizedException(
        'Token không hợp lệ, vui lòng đăng nhập lại',
      )
    }

    const userExist = await this.prisma.users.findUnique({
      where: {
        id: Number(decodeAccessToken.userId),
      },
    })

    if (!userExist) {
      throw new UnauthorizedException(
        'Người dùng không tồn tại, vui lòng đăng nhập lại',
      )
    }

    const accessTokenNew = this.tokenService.createAccessToken(userExist.id)

    res.cookie('accessToken', accessTokenNew, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 60 * 60 * 1000,
    })

    return res.send({
      message: 'Làm mới token thành công',
      data: true,
    })
  }
}
