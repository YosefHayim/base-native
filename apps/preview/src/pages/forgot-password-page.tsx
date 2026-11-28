import copy from '@/copy/forgot-password.json'
import { ComponentPage } from '@/docs/component-page'
import { ForgotPasswordPreview } from '@/pages/forgot-password-preview'

export function ForgotPasswordPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/forgot-password"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <ForgotPasswordPreview />
    </ComponentPage>
  )
}
