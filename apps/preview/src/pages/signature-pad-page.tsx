import copy from '@/copy/signature-pad.json'
import { ComponentPage } from '@/docs/component-page'
import { SignaturePadPreview } from '@/pages/signature-pad-preview'
import { SignaturePadShowcase } from '@/pages/signature-pad-showcase'

export function SignaturePadPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/signature-pad"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SignaturePadShowcase />}
      title={copy.title}
    >
      <SignaturePadPreview />
    </ComponentPage>
  )
}
