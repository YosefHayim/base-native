import copy from '@/copy/multi-select.json'
import { ComponentPage } from '@/docs/component-page'
import { multiSelectPlayground } from '@/docs/playgrounds/multi-select'
import { MultiSelectPreview } from '@/pages/multi-select-preview'
import { MultiSelectShowcase } from '@/pages/multi-select-showcase'

export function MultiSelectPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={multiSelectPlayground}
      previewPath="/preview/multi-select"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MultiSelectShowcase />}
      title={copy.title}
    >
      <MultiSelectPreview />
    </ComponentPage>
  )
}
