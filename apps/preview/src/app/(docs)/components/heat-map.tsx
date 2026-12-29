import copy from '@/copy/heat-map.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { heatMapPlayground } from '@/docs/playgrounds/heat-map'
import { HeatMapPreview } from '@/pages/heat-map-preview'
import { HeatMapShowcase } from '@/pages/heat-map-showcase'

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
      <HeatMapPreview />
    </ComponentPage>
  )
}
