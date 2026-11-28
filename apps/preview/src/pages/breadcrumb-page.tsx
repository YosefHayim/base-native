import copy from '@/copy/breadcrumb.json'
import { ComponentPage } from '@/docs/component-page'
import { BreadcrumbPreview } from '@/pages/breadcrumb-preview'

export function BreadcrumbPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/breadcrumb"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <BreadcrumbPreview />
    </ComponentPage>
  )
}
