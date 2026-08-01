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
    const { to, fullName, orderId, totalPrice, finalPrice, shippingAddress } = params

    await this.transporter.sendMail({
      from: process.env.SMTP_FROM ?? process.env.SMTP_USER ?? 'no-reply@shopee-backend.local',
      to,
      subject: `Xác nhận đơn hàng #${orderId}`,
      html: `
        <h2>Xin chào ${fullName ?? 'bạn'}</h2>
        <p>Đơn hàng của bạn đã được tạo thành công.</p>
        <ul>
          <li>Mã đơn: ${orderId}</li>
          <li>Tổng tiền: ${totalPrice}</li>
          <li>Thành tiền: ${finalPrice}</li>
          <li>Địa chỉ giao hàng: ${shippingAddress}</li>
        </ul>
      `,
    })
  }
}