export class CreateVoucherDto {
  code: string
  shop_id?: number
  type: 'fixed' | 'percentage'
  value: number
  min_order_value?: number
  usage_limit?: number
  expiry_date: string
}

export class ApplyVoucherDto {
  code: string
  order_amount: number
  shop_id?: number
}
