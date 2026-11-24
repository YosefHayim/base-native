import copy from '@/copy/empty.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { EmptyPreview } from '@/pages/empty-preview'

export function EmptyPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/empty"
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
      <EmptyPreview />
    </ComponentPage>
  )
}
