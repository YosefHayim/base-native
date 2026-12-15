import copy from '@/copy/image-viewer.json'
import { ComponentPage } from '@/docs/component-page'
import { ImageViewerPreview } from '@/pages/image-viewer-preview'

export function ImageViewerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/image-viewer"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <ImageViewerPreview />
    </ComponentPage>
  )
}
