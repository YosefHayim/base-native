import copy from '@/copy/qr-code.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { QrCodePreview } from '@/pages/qr-code-preview'

export function QrCodePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/qr-code"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <QrCodePreview />
    </ComponentPage>
  )
}
