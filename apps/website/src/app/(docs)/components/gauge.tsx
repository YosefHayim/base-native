// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { GaugeExamples } from '@/components/charts/gauge/examples'
import { gaugePlayground } from '@/components/charts/gauge/playground'
import { GaugeShowcase } from '@/components/charts/gauge/showcase'
import copy from '@/components/charts/gauge/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/gauge', copy.description)
}

export default function GaugePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={gaugePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<GaugeShowcase />}
      title={copy.title}
    >
      <GaugeExamples />
    </ComponentPage>
  )
}
