import copy from '@/copy/toast.json'
import { ComponentPage } from '@/docs/component-page'
import { ToastPreview } from '@/pages/toast-preview'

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
