import copy from '@/copy/places-map.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { placesMapPlayground } from '@/docs/playgrounds/places-map'
import { PlacesMapPreview } from '@/pages/places-map-preview'
import { PlacesMapShowcase } from '@/pages/places-map-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/places-map',
    copy.description,
  )
}

export default function PlacesMapPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={placesMapPlayground}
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
