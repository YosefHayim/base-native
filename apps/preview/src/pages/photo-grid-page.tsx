import copy from '@/copy/photo-grid.json'
import { ComponentPage } from '@/docs/component-page'
import { PhotoGridPreview } from '@/pages/photo-grid-preview'
import { PhotoGridShowcase } from '@/pages/photo-grid-showcase'

export function PhotoGridPage() {
  return (
    <ComponentPage
      description={copy.description}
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
