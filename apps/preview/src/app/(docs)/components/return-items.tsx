// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/return-items.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { returnItemsPlayground } from '@/docs/playgrounds/shop/return-items'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ReturnItemsExamples } from '@/examples/shop/return-items-examples'
import { ReturnItemsShowcase } from '@/examples/shop/return-items-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/return-items',
    copy.description,
  )
}

export default function ReturnItemsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={returnItemsPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ReturnItemsShowcase />}
      title={copy.title}
    >
      <ReturnItemsExamples />
    </ComponentPage>
  )
}
