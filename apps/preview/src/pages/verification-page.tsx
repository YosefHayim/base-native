import copy from '@/copy/verification.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { VerificationPreview } from '@/pages/verification-preview'

export function VerificationPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/verification"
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
      <VerificationPreview />
    </ComponentPage>
  )
}
