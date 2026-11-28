import copy from '@/copy/progress-steps.json'
import { ComponentPage } from '@/docs/component-page'
import { ProgressStepsPreview } from '@/pages/progress-steps-preview'

export function ProgressStepsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/progress-steps"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <ProgressStepsPreview />
    </ComponentPage>
  )
}
