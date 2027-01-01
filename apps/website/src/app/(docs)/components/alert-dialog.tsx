import copy from '@/copy/alert-dialog.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { alertDialogPlayground } from '@/docs/playgrounds/overlays/alert-dialog'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AlertDialogExamples } from '@/examples/overlays/alert-dialog-examples'
import { AlertDialogShowcase } from '@/examples/overlays/alert-dialog-showcase'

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
