// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/detail-list.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { detailListPlayground } from '@/docs/playgrounds/lists-and-tables/detail-list'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { DetailListExamples } from '@/examples/lists-and-tables/detail-list-examples'
import { DetailListShowcase } from '@/examples/lists-and-tables/detail-list-showcase'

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
