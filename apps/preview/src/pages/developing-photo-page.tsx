import copy from '@/copy/developing-photo.json'
import { ComponentPage } from '@/docs/component-page'
import { developingPhotoPlayground } from '@/docs/playgrounds/developing-photo'
import { DevelopingPhotoPreview } from '@/pages/developing-photo-preview'
import { DevelopingPhotoShowcase } from '@/pages/developing-photo-showcase'

export function DevelopingPhotoPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={developingPhotoPlayground}
      previewPath="/preview/developing-photo"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DevelopingPhotoShowcase />}
      title={copy.title}
    >
      <DevelopingPhotoPreview />
    </ComponentPage>
  )
}
