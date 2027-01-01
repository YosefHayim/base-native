// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { CollapsibleExamples } from '@/components/layout/collapsible/examples'
import { collapsiblePlayground } from '@/components/layout/collapsible/playground'
import { CollapsibleShowcase } from '@/components/layout/collapsible/showcase'
import copy from '@/components/layout/collapsible/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/collapsible',
    copy.description,
  )
}

export default function CollapsiblePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={collapsiblePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CollapsibleShowcase />}
      title={copy.title}
    >
      <CollapsibleExamples />
    </ComponentPage>
  )
}
