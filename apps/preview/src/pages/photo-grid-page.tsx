import copy from '@/copy/photo-grid.json'
import { ComponentPage } from '@/docs/component-page'
import { photoGridPlayground } from '@/docs/playgrounds/photo-grid'
import { PhotoGridPreview } from '@/pages/photo-grid-preview'
import { PhotoGridShowcase } from '@/pages/photo-grid-showcase'

export function PhotoGridPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={photoGridPlayground}
      previewPath="/preview/photo-grid"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PhotoGridShowcase />}
      title={copy.title}
    >
      <PhotoGridPreview />
    </ComponentPage>
  )
}
