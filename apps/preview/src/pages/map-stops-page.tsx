import copy from '@/copy/map-stops.json'
import placeCopy from '@/copy/my-place.json'
import { ComponentPage } from '@/docs/component-page'
import { mapStopsPlayground } from '@/docs/playgrounds/map-stops'
import { MapStopsPreview } from '@/pages/map-stops-preview'
import { MapStopsShowcase } from '@/pages/map-stops-showcase'

export function MapStopsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={mapStopsPlayground}
      previewPath="/preview/map-stops"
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
      <MapStopsPreview />
    </ComponentPage>
  )
}
