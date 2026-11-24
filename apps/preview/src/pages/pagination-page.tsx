import copy from '@/copy/pagination.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { PaginationPreview } from '@/pages/pagination-preview'

export function PaginationPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/pagination"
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
      <PaginationPreview />
    </ComponentPage>
  )
}
