import copy from '@/copy/progress-steps.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { progressStepsPlayground } from '@/docs/playgrounds/progress-steps'
import { ProgressStepsExamples } from '@/pages/progress-steps-examples'
import { ProgressStepsShowcase } from '@/pages/progress-steps-showcase'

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
