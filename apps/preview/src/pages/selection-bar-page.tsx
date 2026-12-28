import copy from '@/copy/selection-bar.json'
import { ComponentPage } from '@/docs/component-page'
import { selectionBarPlayground } from '@/docs/playgrounds/selection-bar'
import { SelectionBarPreview } from '@/pages/selection-bar-preview'
import { SelectionBarShowcase } from '@/pages/selection-bar-showcase'

export function SelectionBarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={selectionBarPlayground}
      previewPath="/preview/selection-bar"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SelectionBarShowcase />}
      title={copy.title}
    >
      <SelectionBarPreview />
    </ComponentPage>
  )
}
