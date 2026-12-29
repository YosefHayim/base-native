import copy from '@/copy/detail-list.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { detailListPlayground } from '@/docs/playgrounds/detail-list'
import { DetailListPreview } from '@/pages/detail-list-preview'
import { DetailListShowcase } from '@/pages/detail-list-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/detail-list',
    copy.description,
  )
}

export default function DetailListPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={detailListPlayground}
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
