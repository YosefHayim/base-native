import copy from '@/copy/input-otp.json'
import { ComponentPage } from '@/docs/component-page'
import { InputOTPPreview } from '@/pages/input-otp-preview'
import { InputOTPShowcase } from '@/pages/input-otp-showcase'

export function InputOTPPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/input-otp"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<InputOTPShowcase />}
      title={copy.title}
    >
      <InputOTPPreview />
    </ComponentPage>
  )
}
