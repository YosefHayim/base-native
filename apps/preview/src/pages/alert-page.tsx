import copy from '@/copy/alert.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { AlertPreview } from '@/pages/alert-preview'

export function AlertPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/alert"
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
      <AlertPreview />
    </ComponentPage>
  )
}
