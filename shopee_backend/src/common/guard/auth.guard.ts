import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { PrismaService } from 'src/module-system/prisma/prisma.service'
import { IS_PUBLIC_KEY } from '../decorators/public.decorator'
import { TokenExpiredError } from 'jsonwebtoken'
import { TokenService } from 'src/module-system/token/token.service'

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private prisma: PrismaService,
    private tokenService: TokenService,
    private reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ])
    if (isPublic) {
      return true
    }

    const req = context.switchToHttp().getRequest()

    const accessToken =
      req.cookies?.accessToken || this.extractTokenFromHeader(req)

    if (!accessToken) {
      throw new UnauthorizedException('Không tìm thấy Token xác thực')
    }

    let decode: any

    try {
      decode = this.tokenService.verifyAccessToken(accessToken)
    } catch (err: any) {
      if (
        err instanceof TokenExpiredError ||
        err?.name === 'TokenExpiredError'
      ) {
        throw new ForbiddenException('AccessToken đã hết hạn')
      }
      throw new UnauthorizedException('Token không hợp lệ hoặc bị lỗi')
    }

    const userIdFromToken = Number(decode.userId || decode.sub)

    const userExists = await this.prisma.users.findUnique({
      where: {
        id: userIdFromToken,
      },
    })

    if (!userExists) {
      throw new UnauthorizedException('Người dùng không tồn tại trong hệ thống')
    }

    req.user = userExists
    return true
  }

  private extractTokenFromHeader(request: any): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? []
    return type === 'Bearer' ? token : undefined
  }
}
