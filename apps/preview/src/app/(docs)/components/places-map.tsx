// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/places-map.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { placesMapPlayground } from '@/docs/playgrounds/maps-and-places/places-map'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { PlacesMapExamples } from '@/examples/maps-and-places/places-map-examples'
import { PlacesMapShowcase } from '@/examples/maps-and-places/places-map-showcase'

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
