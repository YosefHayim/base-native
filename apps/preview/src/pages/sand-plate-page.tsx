import copy from '@/copy/sand-plate.json'
import { ComponentPage } from '@/docs/component-page'
import { sandPlatePlayground } from '@/docs/playgrounds/sand-plate'
import { SandPlatePreview } from '@/pages/sand-plate-preview'
import { SandPlateShowcase } from '@/pages/sand-plate-showcase'

export function SandPlatePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={sandPlatePlayground}
      previewPath="/preview/sand-plate"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SandPlateShowcase />}
      title={copy.title}
    >
      <SandPlatePreview />
    </ComponentPage>
  )
}
