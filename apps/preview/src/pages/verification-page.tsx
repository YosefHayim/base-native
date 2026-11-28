import copy from '@/copy/verification.json'
import { ComponentPage } from '@/docs/component-page'
import { VerificationPreview } from '@/pages/verification-preview'

export function VerificationPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/verification"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <VerificationPreview />
    </ComponentPage>
  )
}
