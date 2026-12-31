// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/compare-changes.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { compareChangesPlayground } from '@/docs/playgrounds/words-and-labels/compare-changes'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { CompareChangesExamples } from '@/examples/words-and-labels/compare-changes-examples'
import { CompareChangesShowcase } from '@/examples/words-and-labels/compare-changes-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/compare-changes',
    copy.description,
  )
}

export default function CompareChangesPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={compareChangesPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CompareChangesShowcase />}
      title={copy.title}
    >
      <CompareChangesExamples />
    </ComponentPage>
  )
}
