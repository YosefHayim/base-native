import copy from '@/copy/spinner.json'
import { ComponentPage } from '@/docs/component-page'
import { SpinnerPreview } from '@/pages/spinner-preview'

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
