// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/qr-code.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { qrCodePlayground } from '@/docs/playgrounds/media/qr-code'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { QrCodeExamples } from '@/examples/media/qr-code-examples'
import { QrCodeShowcase } from '@/examples/media/qr-code-showcase'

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
