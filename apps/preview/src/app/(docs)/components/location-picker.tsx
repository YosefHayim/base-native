import copy from '@/copy/location-picker.json'
import placeCopy from '@/copy/my-place.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { locationPickerPlayground } from '@/docs/playgrounds/maps-and-places/location-picker'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { LocationPickerExamples } from '@/examples/maps-and-places/location-picker-examples'
import { LocationPickerShowcase } from '@/examples/maps-and-places/location-picker-showcase'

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
