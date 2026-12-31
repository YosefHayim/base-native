// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/progress-steps.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { progressStepsPlayground } from '@/docs/playgrounds/navigation/progress-steps'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ProgressStepsExamples } from '@/examples/navigation/progress-steps-examples'
import { ProgressStepsShowcase } from '@/examples/navigation/progress-steps-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/progress-steps',
    copy.description,
  )
}

export default function ProgressStepsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={progressStepsPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ProgressStepsShowcase />}
      title={copy.title}
    >
      <ProgressStepsExamples />
    </ComponentPage>
  )
}
