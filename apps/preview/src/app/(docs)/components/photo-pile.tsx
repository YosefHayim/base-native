import copy from '@/copy/photo-pile.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { photoPilePlayground } from '@/docs/playgrounds/photo-pile'
import { PhotoPileExamples } from '@/pages/photo-pile-examples'
import { PhotoPileShowcase } from '@/pages/photo-pile-showcase'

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
