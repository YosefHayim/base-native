import copy from '@/copy/list-footer.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { listFooterPlayground } from '@/docs/playgrounds/list-footer'
import { ListFooterExamples } from '@/pages/list-footer-examples'
import { ListFooterShowcase } from '@/pages/list-footer-showcase'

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
