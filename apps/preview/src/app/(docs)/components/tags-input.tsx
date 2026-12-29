import copy from '@/copy/tags-input.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { tagsInputPlayground } from '@/docs/playgrounds/tags-input'
import { TagsInputExamples } from '@/pages/tags-input-examples'
import { TagsInputShowcase } from '@/pages/tags-input-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/tags-input',
    copy.description,
  )
}

export default function TagsInputPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={tagsInputPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TagsInputShowcase />}
      title={copy.title}
    >
      <TagsInputExamples />
    </ComponentPage>
  )
}
