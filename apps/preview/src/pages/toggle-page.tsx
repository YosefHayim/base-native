import copy from '@/copy/toggle.json'
import { ComponentPage } from '@/docs/component-page'
import { togglePlayground } from '@/docs/playgrounds/toggle'
import { TogglePreview } from '@/pages/toggle-preview'
import { ToggleShowcase } from '@/pages/toggle-showcase'

export function TogglePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={togglePlayground}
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
