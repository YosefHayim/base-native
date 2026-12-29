import copy from '@/copy/product-options.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { productOptionsPlayground } from '@/docs/playgrounds/product-options'
import { ProductOptionsExamples } from '@/pages/product-options-examples'
import { ProductOptionsShowcase } from '@/pages/product-options-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/product-options',
    copy.description,
  )
}

export default function ProductOptionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={productOptionsPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ProductOptionsShowcase />}
      title={copy.title}
    >
      <ProductOptionsExamples />
    </ComponentPage>
  )
}
