// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { LoadingCoverExamples } from '@/components/feedback/loading-cover/examples'
import { loadingCoverPlayground } from '@/components/feedback/loading-cover/playground'
import { LoadingCoverShowcase } from '@/components/feedback/loading-cover/showcase'
import copy from '@/components/feedback/loading-cover/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/loading-cover',
    copy.description,
  )
}

export default function LoadingCoverPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={loadingCoverPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<LoadingCoverShowcase />}
      title={copy.title}
    >
      <LoadingCoverExamples />
    </ComponentPage>
  )
}
