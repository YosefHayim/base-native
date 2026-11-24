import copy from '@/copy/slider.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { SliderPreview } from '@/pages/slider-preview'

export function SliderPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/slider"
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
      <SliderPreview />
    </ComponentPage>
  )
}
