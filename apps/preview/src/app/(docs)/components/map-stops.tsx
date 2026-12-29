import copy from '@/copy/map-stops.json'
import placeCopy from '@/copy/my-place.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { mapStopsPlayground } from '@/docs/playgrounds/map-stops'
import { MapStopsExamples } from '@/pages/map-stops-examples'
import { MapStopsShowcase } from '@/pages/map-stops-showcase'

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
