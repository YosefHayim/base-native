import copy from '@/copy/coupon-wallet.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { CouponWalletPage } from '@/pages/coupon-wallet-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Coupon wallet',
    '/components/coupon-wallet',
    copy.description,
  )
}

export default function CouponWalletRoute() {
  return <CouponWalletPage />
}
