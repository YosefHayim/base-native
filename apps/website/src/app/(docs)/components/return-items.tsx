// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ReturnItemsExamples } from '@/components/shop/return-items/examples'
import { returnItemsPlayground } from '@/components/shop/return-items/playground'
import { ReturnItemsShowcase } from '@/components/shop/return-items/showcase'
import copy from '@/components/shop/return-items/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
