import copy from '@/copy/seat-map.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { seatMapPlayground } from '@/docs/playgrounds/seat-map'
import { SeatMapExamples } from '@/pages/seat-map-examples'
import { SeatMapShowcase } from '@/pages/seat-map-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/seat-map',
    copy.description,
  )
}

export default function SeatMapPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={seatMapPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SeatMapShowcase />}
      title={copy.title}
    >
      <SeatMapExamples />
    </ComponentPage>
  )
}
