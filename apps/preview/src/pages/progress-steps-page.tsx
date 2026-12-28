import copy from '@/copy/progress-steps.json'
import { ComponentPage } from '@/docs/component-page'
import { progressStepsPlayground } from '@/docs/playgrounds/progress-steps'
import { ProgressStepsPreview } from '@/pages/progress-steps-preview'
import { ProgressStepsShowcase } from '@/pages/progress-steps-showcase'

export function ProgressStepsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={progressStepsPlayground}
      previewPath="/preview/progress-steps"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ProgressStepsShowcase />}
      title={copy.title}
    >
      <ProgressStepsPreview />
    </ComponentPage>
  )
}
