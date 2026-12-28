import copy from '@/copy/coupon-field.json'
import { ComponentPage } from '@/docs/component-page'
import { couponFieldPlayground } from '@/docs/playgrounds/coupon-field'
import { CouponFieldPreview } from '@/pages/coupon-field-preview'
import { CouponFieldShowcase } from '@/pages/coupon-field-showcase'

export function CouponFieldPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={couponFieldPlayground}
      previewPath="/preview/coupon-field"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CouponFieldShowcase />}
      title={copy.title}
    >
      <CouponFieldPreview />
    </ComponentPage>
  )
}
