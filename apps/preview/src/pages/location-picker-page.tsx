import copy from '@/copy/location-picker.json'
import placeCopy from '@/copy/my-place.json'
import { ComponentPage } from '@/docs/component-page'
import { LocationPickerPreview } from '@/pages/location-picker-preview'
import { LocationPickerShowcase } from '@/pages/location-picker-showcase'

export function LocationPickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/location-picker"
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
      <LocationPickerPreview />
    </ComponentPage>
  )
}
