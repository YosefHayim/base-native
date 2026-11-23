import { ComponentPage } from '@/docs/component-page'
import { ProgressPreview } from '@/pages/progress-preview'

import copy from '@/copy/progress.json'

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
