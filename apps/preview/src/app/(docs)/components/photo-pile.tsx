// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/photo-pile.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { photoPilePlayground } from '@/docs/playgrounds/play/photo-pile'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { PhotoPileExamples } from '@/examples/play/photo-pile-examples'
import { PhotoPileShowcase } from '@/examples/play/photo-pile-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/photo-pile',
    copy.description,
  )
}

export default function PhotoPilePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={photoPilePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PhotoPileShowcase />}
      title={copy.title}
    >
      <PhotoPileExamples />
    </ComponentPage>
  )
}
