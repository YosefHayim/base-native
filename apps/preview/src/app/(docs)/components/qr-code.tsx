import copy from '@/copy/qr-code.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { qrCodePlayground } from '@/docs/playgrounds/qr-code'
import { QrCodeExamples } from '@/pages/qr-code-examples'
import { QrCodeShowcase } from '@/pages/qr-code-showcase'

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
