// Written by `pnpm --filter preview facts`. Take this line out to change the page by hand.
import copy from '@/copy/toast.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { toastPlayground } from '@/docs/playgrounds/feedback/toast'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ToastExamples } from '@/examples/feedback/toast-examples'
import { ToastShowcase } from '@/examples/feedback/toast-showcase'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/toast', copy.description)
}

export default function ToastPage() {
  return (
    <ComponentPage
      askedQuestions={copy.askedQuestions}
      description={copy.description}
      playground={toastPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ToastShowcase />}
      title={copy.title}
    >
      <ToastExamples />
    </ComponentPage>
  )
}
