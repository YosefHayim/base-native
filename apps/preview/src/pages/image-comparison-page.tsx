import copy from '@/copy/image-comparison.json'
import { ComponentPage } from '@/docs/component-page'
import { imageComparisonPlayground } from '@/docs/playgrounds/image-comparison'
import { ImageComparisonPreview } from '@/pages/image-comparison-preview'
import { ImageComparisonShowcase } from '@/pages/image-comparison-showcase'

export function ImageComparisonPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={imageComparisonPlayground}
      previewPath="/preview/image-comparison"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ImageComparisonShowcase />}
      title={copy.title}
    >
      <ImageComparisonPreview />
    </ComponentPage>
  )
}
