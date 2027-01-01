// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { WaveProgressExamples } from '@/components/feedback/wave-progress/examples'
import { waveProgressPlayground } from '@/components/feedback/wave-progress/playground'
import { WaveProgressShowcase } from '@/components/feedback/wave-progress/showcase'
import copy from '@/components/feedback/wave-progress/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
