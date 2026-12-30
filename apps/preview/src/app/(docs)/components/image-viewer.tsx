// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/image-viewer.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { imageViewerPlayground } from '@/docs/playgrounds/media/image-viewer'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ImageViewerExamples } from '@/examples/media/image-viewer-examples'
import { ImageViewerShowcase } from '@/examples/media/image-viewer-showcase'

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
