import copy from '@/copy/qr-code.json'
import { ComponentPage } from '@/docs/component-page'
import { QrCodePreview } from '@/pages/qr-code-preview'

export function QrCodePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/qr-code"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <QrCodePreview />
    </ComponentPage>
  )
}
