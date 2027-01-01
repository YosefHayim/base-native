import copy from '@/copy/dialog.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { dialogPlayground } from '@/docs/playgrounds/overlays/dialog'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { DialogExamples } from '@/examples/overlays/dialog-examples'
import { DialogShowcase } from '@/examples/overlays/dialog-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/dialog',
    copy.description,
  )
}

export default function DialogPage() {
  return (
    <ComponentPage
      askedQuestions={copy.askedQuestions}
      description={copy.description}
      playground={dialogPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DialogShowcase />}
      title={copy.title}
    >
      <DialogExamples startsOpen={false} />
    </ComponentPage>
  )
}
