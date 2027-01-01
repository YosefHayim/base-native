// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ListFooterExamples } from '@/components/lists-and-tables/list-footer/examples'
import { listFooterPlayground } from '@/components/lists-and-tables/list-footer/playground'
import { ListFooterShowcase } from '@/components/lists-and-tables/list-footer/showcase'
import copy from '@/components/lists-and-tables/list-footer/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/list-footer',
    copy.description,
  )
}

export default function ListFooterPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={listFooterPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ListFooterShowcase />}
      title={copy.title}
    >
      <ListFooterExamples />
    </ComponentPage>
  )
}
