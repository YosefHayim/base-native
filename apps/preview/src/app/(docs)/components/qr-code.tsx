import copy from '@/copy/qr-code.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { qrCodePlayground } from '@/docs/playgrounds/words-and-labels/qr-code'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { QrCodeExamples } from '@/examples/words-and-labels/qr-code-examples'
import { QrCodeShowcase } from '@/examples/words-and-labels/qr-code-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/qr-code',
    copy.description,
  )
}

export default function QrCodePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={qrCodePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<QrCodeShowcase />}
      title={copy.title}
    >
      <QrCodeExamples />
    </ComponentPage>
  )
}
