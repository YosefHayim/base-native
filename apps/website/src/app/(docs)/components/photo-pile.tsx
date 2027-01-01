// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { PhotoPileExamples } from '@/components/play/photo-pile/examples'
import { photoPilePlayground } from '@/components/play/photo-pile/playground'
import { PhotoPileShowcase } from '@/components/play/photo-pile/showcase'
import copy from '@/components/play/photo-pile/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
