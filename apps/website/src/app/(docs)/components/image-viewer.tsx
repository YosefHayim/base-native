// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ImageViewerExamples } from '@/components/media/image-viewer/examples'
import { imageViewerPlayground } from '@/components/media/image-viewer/playground'
import { ImageViewerShowcase } from '@/components/media/image-viewer/showcase'
import copy from '@/components/media/image-viewer/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
