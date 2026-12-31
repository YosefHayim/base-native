// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/list-footer.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { listFooterPlayground } from '@/docs/playgrounds/lists-and-tables/list-footer'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ListFooterExamples } from '@/examples/lists-and-tables/list-footer-examples'
import { ListFooterShowcase } from '@/examples/lists-and-tables/list-footer-showcase'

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
