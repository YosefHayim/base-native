import copy from '@/copy/wave-progress.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { waveProgressPlayground } from '@/docs/playgrounds/wave-progress'
import { WaveProgressExamples } from '@/pages/wave-progress-examples'
import { WaveProgressShowcase } from '@/pages/wave-progress-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/wave-progress',
    copy.description,
  )
}

export default function WaveProgressPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={waveProgressPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<WaveProgressShowcase />}
      title={copy.title}
    >
      <WaveProgressExamples />
    </ComponentPage>
  )
}
