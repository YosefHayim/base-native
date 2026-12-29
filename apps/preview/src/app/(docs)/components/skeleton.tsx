import copy from '@/copy/skeleton.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { skeletonPlayground } from '@/docs/playgrounds/skeleton'
import { SkeletonExamples } from '@/pages/skeleton-examples'
import { SkeletonShowcase } from '@/pages/skeleton-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/skeleton',
    copy.description,
  )
}

export default function SkeletonPage() {
  return (
    <ComponentPage
      showcase={<SkeletonShowcase />}
      description={copy.description}
      playground={skeletonPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <SkeletonExamples />
    </ComponentPage>
  )
}
