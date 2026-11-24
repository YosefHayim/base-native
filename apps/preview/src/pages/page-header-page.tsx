import copy from '@/copy/page-header.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { PageHeaderPreview } from '@/pages/page-header-preview'

export function PageHeaderPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/page-header"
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
      <PageHeaderPreview />
    </ComponentPage>
  )
}
