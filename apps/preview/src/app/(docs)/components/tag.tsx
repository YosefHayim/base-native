import copy from '@/copy/tag.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { tagPlayground } from '@/docs/playgrounds/tag'
import { TagExamples } from '@/pages/tag-examples'
import { TagShowcase } from '@/pages/tag-showcase'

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
