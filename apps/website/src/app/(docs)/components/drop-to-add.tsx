// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { DropToAddExamples } from '@/components/lists-and-tables/drop-to-add/examples'
import { dropToAddPlayground } from '@/components/lists-and-tables/drop-to-add/playground'
import { DropToAddShowcase } from '@/components/lists-and-tables/drop-to-add/showcase'
import copy from '@/components/lists-and-tables/drop-to-add/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
