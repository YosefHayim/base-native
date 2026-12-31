// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/flying-progress.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { flyingProgressPlayground } from '@/docs/playgrounds/feedback/flying-progress'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { FlyingProgressExamples } from '@/examples/feedback/flying-progress-examples'
import { FlyingProgressShowcase } from '@/examples/feedback/flying-progress-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/flying-progress',
    copy.description,
  )
}

export default function FlyingProgressPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={flyingProgressPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FlyingProgressShowcase />}
      title={copy.title}
    >
      <FlyingProgressExamples />
    </ComponentPage>
  )
}
