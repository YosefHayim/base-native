import copy from '@/copy/location-picker.json'
import placeCopy from '@/copy/my-place.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { locationPickerPlayground } from '@/docs/playgrounds/location-picker'
import { LocationPickerExamples } from '@/pages/location-picker-examples'
import { LocationPickerShowcase } from '@/pages/location-picker-showcase'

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
