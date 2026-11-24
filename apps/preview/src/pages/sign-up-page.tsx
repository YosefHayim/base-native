import copy from '@/copy/sign-up.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { SignUpPreview } from '@/pages/sign-up-preview'

export function SignUpPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/sign-up"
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
      <SignUpPreview />
    </ComponentPage>
  )
}
