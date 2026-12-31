// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/coupon-field.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { couponFieldPlayground } from '@/docs/playgrounds/shop/coupon-field'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { CouponFieldExamples } from '@/examples/shop/coupon-field-examples'
import { CouponFieldShowcase } from '@/examples/shop/coupon-field-showcase'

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
