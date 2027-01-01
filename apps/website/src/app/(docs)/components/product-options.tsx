// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ProductOptionsExamples } from '@/components/shop/product-options/examples'
import { productOptionsPlayground } from '@/components/shop/product-options/playground'
import { ProductOptionsShowcase } from '@/components/shop/product-options/showcase'
import copy from '@/components/shop/product-options/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
