// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ToastExamples } from '@/components/feedback/toast/examples'
import { toastPlayground } from '@/components/feedback/toast/playground'
import { ToastShowcase } from '@/components/feedback/toast/showcase'
import copy from '@/components/feedback/toast/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
