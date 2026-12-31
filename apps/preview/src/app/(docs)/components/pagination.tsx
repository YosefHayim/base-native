// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/pagination.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { paginationPlayground } from '@/docs/playgrounds/navigation/pagination'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { PaginationExamples } from '@/examples/navigation/pagination-examples'
import { PaginationShowcase } from '@/examples/navigation/pagination-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/pagination',
    copy.description,
  )
}

export default function PaginationPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={paginationPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PaginationShowcase />}
      title={copy.title}
    >
      <PaginationExamples />
    </ComponentPage>
  )
}
