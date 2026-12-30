// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/product-options.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { productOptionsPlayground } from '@/docs/playgrounds/shop/product-options'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ProductOptionsExamples } from '@/examples/shop/product-options-examples'
import { ProductOptionsShowcase } from '@/examples/shop/product-options-showcase'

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
