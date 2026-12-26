import copy from '@/copy/photo-pile.json'
import { ComponentPage } from '@/docs/component-page'
import { PhotoPilePreview } from '@/pages/photo-pile-preview'
import { PhotoPileShowcase } from '@/pages/photo-pile-showcase'

export function PhotoPilePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/photo-pile"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PhotoPileShowcase />}
      title={copy.title}
    >
      <PhotoPilePreview />
    </ComponentPage>
  )
}
