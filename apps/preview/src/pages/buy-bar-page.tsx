import copy from '@/copy/buy-bar.json'
import { ComponentPage } from '@/docs/component-page'
import { buyBarPlayground } from '@/docs/playgrounds/buy-bar'
import { BuyBarPreview } from '@/pages/buy-bar-preview'
import { BuyBarShowcase } from '@/pages/buy-bar-showcase'

export function BuyBarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={buyBarPlayground}
      previewPath="/preview/buy-bar"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<BuyBarShowcase />}
      title={copy.title}
    >
      <BuyBarPreview />
    </ComponentPage>
  )
}
