import copy from '@/copy/featured-icon.json'
import { ComponentPage } from '@/docs/component-page'
import { FeaturedIconPreview } from '@/pages/featured-icon-preview'

export function FeaturedIconPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/featured-icon"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <FeaturedIconPreview />
    </ComponentPage>
  )
}
