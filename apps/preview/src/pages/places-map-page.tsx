import copy from '@/copy/places-map.json'
import { ComponentPage } from '@/docs/component-page'
import { placesMapPlayground } from '@/docs/playgrounds/places-map'
import { PlacesMapPreview } from '@/pages/places-map-preview'
import { PlacesMapShowcase } from '@/pages/places-map-showcase'

export function PlacesMapPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={placesMapPlayground}
      previewPath="/preview/places-map"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PlacesMapShowcase />}
      title={copy.title}
    >
      <PlacesMapPreview />
    </ComponentPage>
  )
}
