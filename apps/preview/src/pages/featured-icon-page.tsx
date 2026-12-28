import copy from '@/copy/featured-icon.json'
import { ComponentPage } from '@/docs/component-page'
import { featuredIconPlayground } from '@/docs/playgrounds/featured-icon'
import { FeaturedIconPreview } from '@/pages/featured-icon-preview'
import { FeaturedIconShowcase } from '@/pages/featured-icon-showcase'

export function FeaturedIconPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={featuredIconPlayground}
      previewPath="/preview/featured-icon"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FeaturedIconShowcase />}
      title={copy.title}
    >
      <FeaturedIconPreview />
    </ComponentPage>
  )
}
