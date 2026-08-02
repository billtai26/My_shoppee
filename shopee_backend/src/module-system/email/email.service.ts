import { Injectable } from '@nestjs/common'
import nodemailer from 'nodemailer'

@Injectable()
export class EmailService {
  private readonly transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth:
      process.env.SMTP_USER && process.env.SMTP_PASSWORD
        ? {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASSWORD,
          }
        : undefined,
  })

  async sendOrderConfirmationEmail(params: {
    to: string
    fullName?: string | null
    orderId: string
    totalPrice: number
    finalPrice: number
    shippingAddress: string
  }) {
    const { to, fullName, orderId, totalPrice, finalPrice, shippingAddress } =
      params

    await this.transporter.sendMail({
      from:
        process.env.SMTP_FROM ??
        process.env.SMTP_USER ??
        'no-reply@shopee-backend.local',
      to,
      subject: `Xác nhận đơn hàng #${orderId}`,
      html: `
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
</head>
<body style="margin:0;padding:0;background:#f4f6f9;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f9;padding:30px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:10px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.1);">

          <!-- Header -->
          <tr>
            <td align="center" style="background:#2563eb;padding:24px;">
              <h1 style="margin:0;color:#fff;font-size:24px;">
                🎉 Đặt hàng thành công
              </h1>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px;">
              <h2 style="margin-top:0;color:#333;">
                Xin chào ${fullName ?? 'Quý khách'},
              </h2>

              <p style="color:#555;line-height:1.6;">
                Cảm ơn bạn đã mua hàng. Đơn hàng của bạn đã được tạo thành công và đang được xử lý.
              </p>

              <table width="100%" cellpadding="10" cellspacing="0" style="border-collapse:collapse;margin:24px 0;">
                <tr style="background:#f8fafc;">
                  <td><strong>Mã đơn hàng</strong></td>
                  <td>${orderId}</td>
                </tr>
                <tr>
                  <td><strong>Tổng tiền</strong></td>
                  <td>${totalPrice}</td>
                </tr>
                <tr style="background:#f8fafc;">
                  <td><strong>Giảm giá</strong></td>
                  <td>${Number(totalPrice) - Number(finalPrice)}</td>
                </tr>
                <tr>
                  <td><strong>Thành tiền</strong></td>
                  <td style="color:#dc2626;font-weight:bold;">
                    ${finalPrice}
                  </td>
                </tr>
                <tr style="background:#f8fafc;">
                  <td><strong>Địa chỉ giao hàng</strong></td>
                  <td>${shippingAddress}</td>
                </tr>
              </table>

              <p style="color:#555;line-height:1.6;">
                Chúng tôi sẽ thông báo cho bạn khi đơn hàng được xác nhận và bắt đầu giao.
              </p>

              <div style="text-align:center;margin:30px 0;">
                <a
                  href="https://your-domain.com/orders/${orderId}"
                  style="
                    display:inline-block;
                    padding:12px 24px;
                    background:#2563eb;
                    color:#fff;
                    text-decoration:none;
                    border-radius:6px;
                    font-weight:bold;
                  "
                >
                  Xem chi tiết đơn hàng
                </a>
              </div>

              <p style="color:#666;font-size:14px;">
                Nếu bạn có bất kỳ câu hỏi nào, vui lòng phản hồi email này hoặc liên hệ bộ phận hỗ trợ.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="background:#f8fafc;padding:20px;color:#888;font-size:13px;">
              © ${new Date().getFullYear()} Mall Ordering System<br>
              Cảm ơn bạn đã tin tưởng và sử dụng dịch vụ của chúng tôi.
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`,
    })
  }
}
