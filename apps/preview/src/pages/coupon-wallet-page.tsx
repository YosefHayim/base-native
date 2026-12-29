import copy from '@/copy/coupon-wallet.json'
import { ComponentPage } from '@/docs/component-page'
import { couponWalletPlayground } from '@/docs/playgrounds/coupon-wallet'
import { CouponWalletPreview } from '@/pages/coupon-wallet-preview'
import { CouponWalletShowcase } from '@/pages/coupon-wallet-showcase'

export function CouponWalletPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={couponWalletPlayground}
      previewPath="/preview/coupon-wallet"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CouponWalletShowcase />}
      title={copy.title}
    >
      <CouponWalletPreview />
    </ComponentPage>
  )
}
