import copy from '@/copy/alert-dialog.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { alertDialogPlayground } from '@/docs/playgrounds/alert-dialog'
import { AlertDialogExamples } from '@/pages/alert-dialog-examples'
import { AlertDialogShowcase } from '@/pages/alert-dialog-showcase'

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
