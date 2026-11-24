import copy from '@/copy/breadcrumb.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { BreadcrumbPreview } from '@/pages/breadcrumb-preview'

export function BreadcrumbPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/breadcrumb"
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
      <BreadcrumbPreview />
    </ComponentPage>
  )
}
