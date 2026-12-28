import copy from '@/copy/breath-pacer.json'
import { ComponentPage } from '@/docs/component-page'
import { breathPacerPlayground } from '@/docs/playgrounds/breath-pacer'
import { BreathPacerPreview } from '@/pages/breath-pacer-preview'
import { BreathPacerShowcase } from '@/pages/breath-pacer-showcase'

export function BreathPacerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={breathPacerPlayground}
      previewPath="/preview/breath-pacer"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<BreathPacerShowcase />}
      title={copy.title}
    >
      <BreathPacerPreview />
    </ComponentPage>
  )
}
