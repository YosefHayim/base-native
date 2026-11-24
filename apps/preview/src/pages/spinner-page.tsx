import copy from '@/copy/spinner.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { SpinnerPreview } from '@/pages/spinner-preview'

export function SpinnerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/spinner"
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
      <SpinnerPreview />
    </ComponentPage>
  )
}
