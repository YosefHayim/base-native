import copy from '@/copy/forgot-password.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { ForgotPasswordPreview } from '@/pages/forgot-password-preview'

export function ForgotPasswordPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/forgot-password"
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
      <ForgotPasswordPreview />
    </ComponentPage>
  )
}
