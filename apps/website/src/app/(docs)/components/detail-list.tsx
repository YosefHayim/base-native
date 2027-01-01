// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { DetailListExamples } from '@/components/lists-and-tables/detail-list/examples'
import { detailListPlayground } from '@/components/lists-and-tables/detail-list/playground'
import { DetailListShowcase } from '@/components/lists-and-tables/detail-list/showcase'
import copy from '@/components/lists-and-tables/detail-list/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
      <DetailListExamples />
    </ComponentPage>
  )
}
