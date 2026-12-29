import copy from '@/copy/image-viewer.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { imageViewerPlayground } from '@/docs/playgrounds/image-viewer'
import { ImageViewerExamples } from '@/pages/image-viewer-examples'
import { ImageViewerShowcase } from '@/pages/image-viewer-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/image-viewer',
    copy.description,
  )
}

export default function ImageViewerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={imageViewerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ImageViewerShowcase />}
      title={copy.title}
    >
      <ImageViewerExamples />
    </ComponentPage>
  )
}
