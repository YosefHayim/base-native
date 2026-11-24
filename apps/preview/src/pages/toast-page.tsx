import { ComponentPage } from '@/docs/component-page'
import { ToastPreview } from '@/pages/toast-preview'

import copy from '@/copy/toast.json'

export function ToastPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/toast"
      title={copy.title}
    >
      <ToastPreview />
    </ComponentPage>
  )
}
