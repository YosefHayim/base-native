import copy from '@/copy/sign-up.json'
import { ComponentPage } from '@/docs/component-page'
import { SignUpPreview } from '@/pages/sign-up-preview'

export function SignUpPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/sign-up"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <SignUpPreview />
    </ComponentPage>
  )
}
