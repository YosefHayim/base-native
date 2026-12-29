import copy from '@/copy/pagination.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { paginationPlayground } from '@/docs/playgrounds/pagination'
import { PaginationExamples } from '@/pages/pagination-examples'
import { PaginationShowcase } from '@/pages/pagination-showcase'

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
