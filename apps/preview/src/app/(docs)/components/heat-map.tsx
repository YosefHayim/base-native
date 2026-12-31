// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/heat-map.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { heatMapPlayground } from '@/docs/playgrounds/charts/heat-map'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { HeatMapExamples } from '@/examples/charts/heat-map-examples'
import { HeatMapShowcase } from '@/examples/charts/heat-map-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/heat-map',
    copy.description,
  )
}

export default function HeatMapPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={heatMapPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<HeatMapShowcase />}
      title={copy.title}
    >
      <HeatMapExamples />
    </ComponentPage>
  )
}
