import copy from '@/copy/tags-input.json'
import { ComponentPage } from '@/docs/component-page'
import { tagsInputPlayground } from '@/docs/playgrounds/tags-input'
import { TagsInputPreview } from '@/pages/tags-input-preview'
import { TagsInputShowcase } from '@/pages/tags-input-showcase'

export function TagsInputPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={tagsInputPlayground}
      previewPath="/preview/tags-input"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TagsInputShowcase />}
      title={copy.title}
    >
      <TagsInputPreview />
    </ComponentPage>
  )
}
