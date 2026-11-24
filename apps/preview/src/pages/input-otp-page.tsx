import copy from '@/copy/input-otp.json'
import { ComponentPage } from '@/docs/component-page'
import { InputOTPPreview } from '@/pages/input-otp-preview'

export function InputOTPPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/input-otp"
      title={copy.title}
    >
      <InputOTPPreview />
    </ComponentPage>
  )
}
