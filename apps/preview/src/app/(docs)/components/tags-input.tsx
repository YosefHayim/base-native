// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/tags-input.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { tagsInputPlayground } from '@/docs/playgrounds/fields/tags-input'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TagsInputExamples } from '@/examples/fields/tags-input-examples'
import { TagsInputShowcase } from '@/examples/fields/tags-input-showcase'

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
