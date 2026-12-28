import copy from '@/copy/seat-map.json'
import { ComponentPage } from '@/docs/component-page'
import { seatMapPlayground } from '@/docs/playgrounds/seat-map'
import { SeatMapPreview } from '@/pages/seat-map-preview'
import { SeatMapShowcase } from '@/pages/seat-map-showcase'

export function SeatMapPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={seatMapPlayground}
      previewPath="/preview/seat-map"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SeatMapShowcase />}
      title={copy.title}
    >
      <SeatMapPreview />
    </ComponentPage>
  )
}
