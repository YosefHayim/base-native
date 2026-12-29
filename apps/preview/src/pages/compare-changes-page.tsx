import copy from '@/copy/compare-changes.json'
import { ComponentPage } from '@/docs/component-page'
import { compareChangesPlayground } from '@/docs/playgrounds/compare-changes'
import { CompareChangesPreview } from '@/pages/compare-changes-preview'
import { CompareChangesShowcase } from '@/pages/compare-changes-showcase'

export function CompareChangesPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={compareChangesPlayground}
      previewPath="/preview/compare-changes"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CompareChangesShowcase />}
      title={copy.title}
    >
      <CompareChangesPreview />
    </ComponentPage>
  )
}
