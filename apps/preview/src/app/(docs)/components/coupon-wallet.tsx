import copy from '@/copy/coupon-wallet.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { couponWalletPlayground } from '@/docs/playgrounds/coupon-wallet'
import { CouponWalletExamples } from '@/pages/coupon-wallet-examples'
import { CouponWalletShowcase } from '@/pages/coupon-wallet-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/coupon-wallet',
    copy.description,
  )
}

export default function CouponWalletPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={couponWalletPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CouponWalletShowcase />}
      title={copy.title}
    >
      <CouponWalletExamples />
    </ComponentPage>
  )
}
