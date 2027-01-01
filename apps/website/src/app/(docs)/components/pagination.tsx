// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { PaginationExamples } from '@/components/navigation/pagination/examples'
import { paginationPlayground } from '@/components/navigation/pagination/playground'
import { PaginationShowcase } from '@/components/navigation/pagination/showcase'
import copy from '@/components/navigation/pagination/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
