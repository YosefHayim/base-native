// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { HeatMapExamples } from '@/components/charts/heat-map/examples'
import { heatMapPlayground } from '@/components/charts/heat-map/playground'
import { HeatMapShowcase } from '@/components/charts/heat-map/showcase'
import copy from '@/components/charts/heat-map/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
