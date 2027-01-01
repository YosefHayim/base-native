// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SeatMapExamples } from '@/components/maps-and-places/seat-map/examples'
import { seatMapPlayground } from '@/components/maps-and-places/seat-map/playground'
import { SeatMapShowcase } from '@/components/maps-and-places/seat-map/showcase'
import copy from '@/components/maps-and-places/seat-map/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
