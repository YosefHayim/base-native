import copy from '@/copy/progress.json'
import { ComponentPage } from '@/docs/component-page'
import { ProgressPreview } from '@/pages/progress-preview'

export function ProgressPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/progress"
      title={copy.title}
    >
      <ProgressPreview />
    </ComponentPage>
  )
}
