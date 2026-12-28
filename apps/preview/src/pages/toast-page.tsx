import copy from '@/copy/toast.json'
import { ComponentPage } from '@/docs/component-page'
import { toastPlayground } from '@/docs/playgrounds/toast'
import { ToastPreview } from '@/pages/toast-preview'
import { ToastShowcase } from '@/pages/toast-showcase'

export function ToastPage() {
  return (
    <ComponentPage
      showcase={<ToastShowcase />}
      description={copy.description}
      playground={toastPlayground}
      previewPath="/preview/toast"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <ToastPreview />
    </ComponentPage>
  )
}
