// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/progress.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { progressPlayground } from '@/docs/playgrounds/feedback/progress'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ProgressExamples } from '@/examples/feedback/progress-examples'
import { ProgressShowcase } from '@/examples/feedback/progress-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/progress',
    copy.description,
  )
}

export default function ProgressPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={progressPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ProgressShowcase />}
      title={copy.title}
    >
      <ProgressExamples />
    </ComponentPage>
  )
}
