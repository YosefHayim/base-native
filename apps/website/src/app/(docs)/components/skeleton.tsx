// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import copy from '@/copy/skeleton.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { skeletonPlayground } from '@/docs/playgrounds/feedback/skeleton'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SkeletonExamples } from '@/examples/feedback/skeleton-examples'
import { SkeletonShowcase } from '@/examples/feedback/skeleton-showcase'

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
      askedQuestions={copy.askedQuestions}
      description={copy.description}
      playground={skeletonPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SkeletonShowcase />}
      title={copy.title}
    >
      <SkeletonExamples />
    </ComponentPage>
  )
}
