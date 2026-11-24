import copy from '@/copy/progress-steps.json'
import { ComponentPage } from '@/docs/component-page'
import { ProgressStepsPreview } from '@/pages/progress-steps-preview'

export function ProgressStepsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/progress-steps"
      title={copy.title}
    >
      <ProgressStepsPreview />
    </ComponentPage>
  )
}
