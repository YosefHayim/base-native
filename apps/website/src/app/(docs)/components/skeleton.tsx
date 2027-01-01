// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SkeletonExamples } from '@/components/feedback/skeleton/examples'
import { skeletonPlayground } from '@/components/feedback/skeleton/playground'
import { SkeletonShowcase } from '@/components/feedback/skeleton/showcase'
import copy from '@/components/feedback/skeleton/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
