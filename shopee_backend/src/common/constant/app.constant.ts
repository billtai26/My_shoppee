import 'dotenv/config'

export const DATABASE_URL = process.env.DATABASE_URL
export const PORT = process.env.PORT
export const JWT_ACCESS_SECRET = process.env.JWT_ACCESSTOKEN_SECRET
export const JWT_REFRESH_SECRET = process.env.JWT_REFRESHTOKEN_SECRET
export const RABBITMQ_URL = process.env.RABBITMQ_URL
export const SMTP_HOST = process.env.SMTP_HOST
export const SMTP_PORT = process.env.SMTP_PORT
export const SMTP_SECURE = process.env.SMTP_SECURE
export const SMTP_USER = process.env.SMTP_USER
export const SMTP_PASSWORD = process.env.SMTP_PASSWORD
export const SMTP_FROM = process.env.SMTP_FROM

console.log('\n', {
  DATABASE_URL: DATABASE_URL,
  PORT: PORT,
  JWT_ACCESS_SECRET: JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET: JWT_REFRESH_SECRET,
  RABBITMQ_URL: RABBITMQ_URL,
  SMTP_HOST: SMTP_HOST,
  SMTP_PORT: SMTP_PORT,
  SMTP_SECURE: SMTP_SECURE,
  SMTP_USER: SMTP_USER,
  SMTP_PASSWORD: SMTP_PASSWORD,
  SMTP_FROM: SMTP_FROM,
})
