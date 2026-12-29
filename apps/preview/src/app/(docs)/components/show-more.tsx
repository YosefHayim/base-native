import copy from '@/copy/show-more.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { showMorePlayground } from '@/docs/playgrounds/show-more'
import { ShowMoreExamples } from '@/pages/show-more-examples'
import { ShowMoreShowcase } from '@/pages/show-more-showcase'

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
