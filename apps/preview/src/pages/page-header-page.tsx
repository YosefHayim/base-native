import copy from '@/copy/page-header.json'
import { ComponentPage } from '@/docs/component-page'
import { pageHeaderPlayground } from '@/docs/playgrounds/page-header'
import { PageHeaderPreview } from '@/pages/page-header-preview'
import { PageHeaderShowcase } from '@/pages/page-header-showcase'

export function PageHeaderPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={pageHeaderPlayground}
      previewPath="/preview/page-header"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PageHeaderShowcase />}
      title={copy.title}
    >
      <PageHeaderPreview />
    </ComponentPage>
  )
}
