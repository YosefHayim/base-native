// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/gauge.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { gaugePlayground } from '@/docs/playgrounds/charts/gauge'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { GaugeExamples } from '@/examples/charts/gauge-examples'
import { GaugeShowcase } from '@/examples/charts/gauge-showcase'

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
