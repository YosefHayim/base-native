import copy from '@/copy/shimmer-text.json'
import { ComponentPage } from '@/docs/component-page'
import { shimmerTextPlayground } from '@/docs/playgrounds/shimmer-text'
import { ShimmerTextPreview } from '@/pages/shimmer-text-preview'
import { ShimmerTextShowcase } from '@/pages/shimmer-text-showcase'

export function ShimmerTextPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={shimmerTextPlayground}
      previewPath="/preview/shimmer-text"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ShimmerTextShowcase />}
      title={copy.title}
    >
      <ShimmerTextPreview />
    </ComponentPage>
  )
}
