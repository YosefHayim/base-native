import copy from '@/copy/loading-cover.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { loadingCoverPlayground } from '@/docs/playgrounds/loading-cover'
import { LoadingCoverExamples } from '@/pages/loading-cover-examples'
import { LoadingCoverShowcase } from '@/pages/loading-cover-showcase'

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
