// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ProgressStepsExamples } from '@/components/navigation/progress-steps/examples'
import { progressStepsPlayground } from '@/components/navigation/progress-steps/playground'
import { ProgressStepsShowcase } from '@/components/navigation/progress-steps/showcase'
import copy from '@/components/navigation/progress-steps/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
