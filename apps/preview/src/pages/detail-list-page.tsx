import copy from '@/copy/detail-list.json'
import { ComponentPage } from '@/docs/component-page'
import { detailListPlayground } from '@/docs/playgrounds/detail-list'
import { DetailListPreview } from '@/pages/detail-list-preview'
import { DetailListShowcase } from '@/pages/detail-list-showcase'

export function DetailListPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={detailListPlayground}
      previewPath="/preview/detail-list"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DetailListShowcase />}
      title={copy.title}
    >
      <DetailListPreview />
    </ComponentPage>
  )
}
