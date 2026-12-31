// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/show-more.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { showMorePlayground } from '@/docs/playgrounds/words-and-labels/show-more'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ShowMoreExamples } from '@/examples/words-and-labels/show-more-examples'
import { ShowMoreShowcase } from '@/examples/words-and-labels/show-more-showcase'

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
