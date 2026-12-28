import copy from '@/copy/price-tug.json'
import { ComponentPage } from '@/docs/component-page'
import { priceTugPlayground } from '@/docs/playgrounds/price-tug'
import { PriceTugPreview } from '@/pages/price-tug-preview'
import { PriceTugShowcase } from '@/pages/price-tug-showcase'

export function PriceTugPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={priceTugPlayground}
      previewPath="/preview/price-tug"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PriceTugShowcase />}
      title={copy.title}
    >
      <PriceTugPreview />
    </ComponentPage>
  )
}
