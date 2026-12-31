// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/tag.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { tagPlayground } from '@/docs/playgrounds/words-and-labels/tag'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TagExamples } from '@/examples/words-and-labels/tag-examples'
import { TagShowcase } from '@/examples/words-and-labels/tag-showcase'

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
