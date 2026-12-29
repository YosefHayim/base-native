import copy from '@/copy/gauge.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { gaugePlayground } from '@/docs/playgrounds/gauge'
import { GaugeExamples } from '@/pages/gauge-examples'
import { GaugeShowcase } from '@/pages/gauge-showcase'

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
