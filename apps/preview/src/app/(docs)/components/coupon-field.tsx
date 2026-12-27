import { writeControlMetadata } from '@/docs/page-metadata'
import { CouponFieldPage } from '@/pages/coupon-field-page'

export function generateMetadata() {
  return writeControlMetadata('Coupon field')
}

export default function CouponFieldRoute() {
  return <CouponFieldPage />
}
