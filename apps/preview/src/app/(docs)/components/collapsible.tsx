// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/collapsible.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { collapsiblePlayground } from '@/docs/playgrounds/layout/collapsible'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { CollapsibleExamples } from '@/examples/layout/collapsible-examples'
import { CollapsibleShowcase } from '@/examples/layout/collapsible-showcase'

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
