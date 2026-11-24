import copy from '@/copy/play-button.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { PlayButtonPreview } from '@/pages/play-button-preview'

export function PlayButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/play-button"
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
      <PlayButtonPreview />
    </ComponentPage>
  )
}
