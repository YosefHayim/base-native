import copy from '@/copy/skeleton.json'
import { ComponentPage } from '@/docs/component-page'
import { skeletonPlayground } from '@/docs/playgrounds/skeleton'
import { SkeletonPreview } from '@/pages/skeleton-preview'
import { SkeletonShowcase } from '@/pages/skeleton-showcase'

export function SkeletonPage() {
  return (
    <ComponentPage
      showcase={<SkeletonShowcase />}
      description={copy.description}
      playground={skeletonPlayground}
      previewPath="/preview/skeleton"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <SkeletonPreview />
    </ComponentPage>
  )
}
