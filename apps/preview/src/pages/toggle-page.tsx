import copy from '@/copy/toggle.json'
import { ComponentPage } from '@/docs/component-page'
import { TogglePreview } from '@/pages/toggle-preview'
import { ToggleShowcase } from '@/pages/toggle-showcase'

export function TogglePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/toggle"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ToggleShowcase />}
      title={copy.title}
    >
      <TogglePreview />
    </ComponentPage>
  )
}
