import copy from '@/copy/compare-changes.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { compareChangesPlayground } from '@/docs/playgrounds/compare-changes'
import { CompareChangesExamples } from '@/pages/compare-changes-examples'
import { CompareChangesShowcase } from '@/pages/compare-changes-showcase'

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
