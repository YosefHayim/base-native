import { AlertDialogExamples } from '@/components/overlays/alert-dialog/examples'
import { alertDialogPlayground } from '@/components/overlays/alert-dialog/playground'
import { AlertDialogShowcase } from '@/components/overlays/alert-dialog/showcase'
import copy from '@/components/overlays/alert-dialog/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/alert-dialog',
    copy.description,
  )
}

export default function AlertDialogPage() {
  return (
    <ComponentPage
      askedQuestions={copy.askedQuestions}
      description={copy.description}
      playground={alertDialogPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AlertDialogShowcase />}
      title={copy.title}
    >
      <AlertDialogExamples layout="horizontal" />
    </ComponentPage>
  )
}
