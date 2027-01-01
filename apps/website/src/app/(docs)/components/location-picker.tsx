import { LocationPickerExamples } from '@/components/maps-and-places/location-picker/examples'
import { locationPickerPlayground } from '@/components/maps-and-places/location-picker/playground'
import { LocationPickerShowcase } from '@/components/maps-and-places/location-picker/showcase'
import copy from '@/components/maps-and-places/location-picker/words.json'
import placeCopy from '@/copy/my-place.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/location-picker',
    copy.description,
  )
}

export default function LocationPickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={locationPickerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
        installStep: placeCopy.phoneStep,
      }}
      showcase={<LocationPickerShowcase />}
      title={copy.title}
    >
      <LocationPickerExamples />
    </ComponentPage>
  )
}
