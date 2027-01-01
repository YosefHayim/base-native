// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { CouponWalletExamples } from '@/components/shop/coupon-wallet/examples'
import { couponWalletPlayground } from '@/components/shop/coupon-wallet/playground'
import { CouponWalletShowcase } from '@/components/shop/coupon-wallet/showcase'
import copy from '@/components/shop/coupon-wallet/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
