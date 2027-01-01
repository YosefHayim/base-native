// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { QrCodeExamples } from '@/components/media/qr-code/examples'
import { qrCodePlayground } from '@/components/media/qr-code/playground'
import { QrCodeShowcase } from '@/components/media/qr-code/showcase'
import copy from '@/components/media/qr-code/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
