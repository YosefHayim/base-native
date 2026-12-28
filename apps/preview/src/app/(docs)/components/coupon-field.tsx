import copy from '@/copy/coupon-field.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { CouponFieldPage } from '@/pages/coupon-field-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Coupon field',
    '/components/coupon-field',
    copy.description,
  )
}

export default function CouponFieldRoute() {
  return <CouponFieldPage />
}
