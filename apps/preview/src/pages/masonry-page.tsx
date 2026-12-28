import copy from '@/copy/masonry.json'
import { ComponentPage } from '@/docs/component-page'
import { masonryPlayground } from '@/docs/playgrounds/masonry'
import { MasonryPreview } from '@/pages/masonry-preview'
import { MasonryShowcase } from '@/pages/masonry-showcase'

export function MasonryPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={masonryPlayground}
      previewPath="/preview/masonry"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MasonryShowcase />}
      title={copy.title}
    >
      <MasonryPreview />
    </ComponentPage>
  )
}
