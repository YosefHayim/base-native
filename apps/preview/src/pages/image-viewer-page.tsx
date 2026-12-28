import copy from '@/copy/image-viewer.json'
import { ComponentPage } from '@/docs/component-page'
import { imageViewerPlayground } from '@/docs/playgrounds/image-viewer'
import { ImageViewerPreview } from '@/pages/image-viewer-preview'
import { ImageViewerShowcase } from '@/pages/image-viewer-showcase'

export function ImageViewerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={imageViewerPlayground}
      previewPath="/preview/image-viewer"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ImageViewerShowcase />}
      title={copy.title}
    >
      <ImageViewerPreview />
    </ComponentPage>
  )
}
