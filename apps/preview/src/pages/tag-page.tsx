import copy from '@/copy/tag.json'
import { ComponentPage } from '@/docs/component-page'
import { tagPlayground } from '@/docs/playgrounds/tag'
import { TagPreview } from '@/pages/tag-preview'
import { TagShowcase } from '@/pages/tag-showcase'

export function TagPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={tagPlayground}
      previewPath="/preview/tag"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TagShowcase />}
      title={copy.title}
    >
      <TagPreview />
    </ComponentPage>
  )
}
