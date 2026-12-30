// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/seat-map.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { seatMapPlayground } from '@/docs/playgrounds/maps-and-places/seat-map'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SeatMapExamples } from '@/examples/maps-and-places/seat-map-examples'
import { SeatMapShowcase } from '@/examples/maps-and-places/seat-map-showcase'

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
