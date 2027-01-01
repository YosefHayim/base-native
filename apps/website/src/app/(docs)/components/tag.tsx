// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TagExamples } from '@/components/words-and-labels/tag/examples'
import { tagPlayground } from '@/components/words-and-labels/tag/playground'
import { TagShowcase } from '@/components/words-and-labels/tag/showcase'
import copy from '@/components/words-and-labels/tag/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/tag', copy.description)
}

export default function TagPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={tagPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TagShowcase />}
      title={copy.title}
    >
      <TagExamples />
    </ComponentPage>
  )
}
