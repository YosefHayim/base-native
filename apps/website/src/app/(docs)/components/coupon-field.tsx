// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { CouponFieldExamples } from '@/components/shop/coupon-field/examples'
import { couponFieldPlayground } from '@/components/shop/coupon-field/playground'
import { CouponFieldShowcase } from '@/components/shop/coupon-field/showcase'
import copy from '@/components/shop/coupon-field/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/coupon-field',
    copy.description,
  )
}

export default function CouponFieldPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={couponFieldPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CouponFieldShowcase />}
      title={copy.title}
    >
      <CouponFieldExamples />
    </ComponentPage>
  )
}
