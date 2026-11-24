import copy from '@/copy/toast.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { ToastPreview } from '@/pages/toast-preview'

export function ToastPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/toast"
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
      <ToastPreview />
    </ComponentPage>
  )
}
