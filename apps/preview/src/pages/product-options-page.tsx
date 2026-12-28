import copy from '@/copy/product-options.json'
import { ComponentPage } from '@/docs/component-page'
import { productOptionsPlayground } from '@/docs/playgrounds/product-options'
import { ProductOptionsPreview } from '@/pages/product-options-preview'
import { ProductOptionsShowcase } from '@/pages/product-options-showcase'

export function ProductOptionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={productOptionsPlayground}
      previewPath="/preview/product-options"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ProductOptionsShowcase />}
      title={copy.title}
    >
      <ProductOptionsPreview />
    </ComponentPage>
  )
}
