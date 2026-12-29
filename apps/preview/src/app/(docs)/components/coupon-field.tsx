import copy from '@/copy/coupon-field.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { couponFieldPlayground } from '@/docs/playgrounds/coupon-field'
import { CouponFieldExamples } from '@/pages/coupon-field-examples'
import { CouponFieldShowcase } from '@/pages/coupon-field-showcase'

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
