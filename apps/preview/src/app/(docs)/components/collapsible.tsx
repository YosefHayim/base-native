import copy from '@/copy/collapsible.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { collapsiblePlayground } from '@/docs/playgrounds/collapsible'
import { CollapsibleExamples } from '@/pages/collapsible-examples'
import { CollapsibleShowcase } from '@/pages/collapsible-showcase'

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
