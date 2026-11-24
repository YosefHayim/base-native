import { ComponentPage } from '@/docs/component-page'
import { InputOTPPreview } from '@/pages/input-otp-preview'

import copy from '@/copy/input-otp.json'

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
