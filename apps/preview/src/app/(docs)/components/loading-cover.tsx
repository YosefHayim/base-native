// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/loading-cover.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { loadingCoverPlayground } from '@/docs/playgrounds/feedback/loading-cover'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { LoadingCoverExamples } from '@/examples/feedback/loading-cover-examples'
import { LoadingCoverShowcase } from '@/examples/feedback/loading-cover-showcase'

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
