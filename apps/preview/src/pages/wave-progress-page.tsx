import copy from '@/copy/wave-progress.json'
import { ComponentPage } from '@/docs/component-page'
import { waveProgressPlayground } from '@/docs/playgrounds/wave-progress'
import { WaveProgressPreview } from '@/pages/wave-progress-preview'
import { WaveProgressShowcase } from '@/pages/wave-progress-showcase'

export function WaveProgressPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={waveProgressPlayground}
      previewPath="/preview/wave-progress"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<WaveProgressShowcase />}
      title={copy.title}
    >
      <WaveProgressPreview />
    </ComponentPage>
  )
}
