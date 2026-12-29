import copy from '@/copy/toast.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { toastPlayground } from '@/docs/playgrounds/toast'
import { ToastExamples } from '@/pages/toast-examples'
import { ToastShowcase } from '@/pages/toast-showcase'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/toast', copy.description)
}

export default function ToastPage() {
  return (
    <ComponentPage
      showcase={<ToastShowcase />}
      description={copy.description}
      playground={toastPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <ToastExamples />
    </ComponentPage>
  )
}
