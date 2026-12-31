// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/wave-progress.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { waveProgressPlayground } from '@/docs/playgrounds/feedback/wave-progress'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { WaveProgressExamples } from '@/examples/feedback/wave-progress-examples'
import { WaveProgressShowcase } from '@/examples/feedback/wave-progress-showcase'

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
