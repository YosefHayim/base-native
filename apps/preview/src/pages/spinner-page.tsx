import { ComponentPage } from '@/docs/component-page'
import { SpinnerPreview } from '@/pages/spinner-preview'

import copy from '@/copy/spinner.json'

export function SpinnerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/spinner"
      title={copy.title}
    >
      <SpinnerPreview />
    </ComponentPage>
  )
}
