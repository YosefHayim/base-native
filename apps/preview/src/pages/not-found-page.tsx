import copy from '@/copy/not-found.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { NotFoundPreview } from '@/pages/not-found-preview'

export function NotFoundPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/not-found"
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
      <NotFoundPreview />
    </ComponentPage>
  )
}
