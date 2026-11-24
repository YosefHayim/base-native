import copy from '@/copy/image-picker.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { ImagePickerPreview } from '@/pages/image-picker-preview'

export function ImagePickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/image-picker"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <ImagePickerPreview />
    </ComponentPage>
  )
}
