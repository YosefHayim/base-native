// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TagsInputExamples } from '@/components/fields/tags-input/examples'
import { tagsInputPlayground } from '@/components/fields/tags-input/playground'
import { TagsInputShowcase } from '@/components/fields/tags-input/showcase'
import copy from '@/components/fields/tags-input/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
