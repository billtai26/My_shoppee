import { BadRequestException, Injectable } from '@nestjs/common'
import {
  JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET,
} from 'src/common/constant/app.constant'
import jwt from 'jsonwebtoken'

const JWT_SECRET_KEY = JWT_ACCESS_SECRET
const JWT_REFRESH_SECRET_KEY = JWT_REFRESH_SECRET

@Injectable()
export class TokenService {
  createAccessToken(userId: number) {
    if (!userId) throw new BadRequestException('Không có userId để tạo token')

    const payload = { userId }
    return jwt.sign(payload, JWT_SECRET_KEY as string, {
      expiresIn: '1h',
    })
  }

  createRefreshToken(userId: number) {
    if (!userId) throw new BadRequestException('Không có userId để tạo token')

    const payload = { userId }
    return jwt.sign(payload, JWT_REFRESH_SECRET_KEY as string, {
      expiresIn: '7d',
    })
  }

  verifyAccessToken(accessToken: string, options?: jwt.VerifyOptions) {
    return jwt.verify(accessToken, JWT_SECRET_KEY as string, options)
  }

  verifyRefreshToken(refreshToken: string, options?: jwt.VerifyOptions) {
    return jwt.verify(refreshToken, JWT_REFRESH_SECRET as string, options)
  }
}
