import copy from '@/copy/input-otp.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { InputOTPPreview } from '@/pages/input-otp-preview'

export function InputOTPPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/input-otp"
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
      <InputOTPPreview />
    </ComponentPage>
  )
}
