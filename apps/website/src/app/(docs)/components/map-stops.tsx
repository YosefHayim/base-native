import { MapStopsExamples } from '@/components/maps-and-places/map-stops/examples'
import { mapStopsPlayground } from '@/components/maps-and-places/map-stops/playground'
import { MapStopsShowcase } from '@/components/maps-and-places/map-stops/showcase'
import copy from '@/components/maps-and-places/map-stops/words.json'
import placeCopy from '@/copy/my-place.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/map-stops',
    copy.description,
  )
}

export default function MapStopsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={mapStopsPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
        installStep: placeCopy.phoneStep,
      }}
      showcase={<MapStopsShowcase />}
      title={copy.title}
    >
      <MapStopsExamples />
    </ComponentPage>
  )
}
