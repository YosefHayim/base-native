// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/drop-to-add.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { dropToAddPlayground } from '@/docs/playgrounds/lists-and-tables/drop-to-add'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { DropToAddExamples } from '@/examples/lists-and-tables/drop-to-add-examples'
import { DropToAddShowcase } from '@/examples/lists-and-tables/drop-to-add-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/drop-to-add',
    copy.description,
  )
}

export default function DropToAddPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={dropToAddPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DropToAddShowcase />}
      title={copy.title}
    >
      <DropToAddExamples />
    </ComponentPage>
  )
}
