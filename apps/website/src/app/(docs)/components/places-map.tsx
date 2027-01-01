// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { PlacesMapExamples } from '@/components/maps-and-places/places-map/examples'
import { placesMapPlayground } from '@/components/maps-and-places/places-map/playground'
import { PlacesMapShowcase } from '@/components/maps-and-places/places-map/showcase'
import copy from '@/components/maps-and-places/places-map/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
      <PlacesMapExamples />
    </ComponentPage>
  )
}
