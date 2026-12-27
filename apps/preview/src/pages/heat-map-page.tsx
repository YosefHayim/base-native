import copy from '@/copy/heat-map.json'
import { ComponentPage } from '@/docs/component-page'
import { HeatMapPreview } from '@/pages/heat-map-preview'
import { HeatMapShowcase } from '@/pages/heat-map-showcase'

export function HeatMapPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/heat-map"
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
