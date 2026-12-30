// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/coupon-wallet.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { couponWalletPlayground } from '@/docs/playgrounds/shop/coupon-wallet'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { CouponWalletExamples } from '@/examples/shop/coupon-wallet-examples'
import { CouponWalletShowcase } from '@/examples/shop/coupon-wallet-showcase'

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
