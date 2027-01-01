// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ShowMoreExamples } from '@/components/words-and-labels/show-more/examples'
import { showMorePlayground } from '@/components/words-and-labels/show-more/playground'
import { ShowMoreShowcase } from '@/components/words-and-labels/show-more/showcase'
import copy from '@/components/words-and-labels/show-more/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/show-more',
    copy.description,
  )
}

export default function ShowMorePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={showMorePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ShowMoreShowcase />}
      title={copy.title}
    >
      <ShowMoreExamples />
    </ComponentPage>
  )
}
