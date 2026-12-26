import copy from '@/copy/password-field.json'
import { ComponentPage } from '@/docs/component-page'
import { PasswordFieldPreview } from '@/pages/password-field-preview'
import { PasswordFieldShowcase } from '@/pages/password-field-showcase'

export function PasswordFieldPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/password-field"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PasswordFieldShowcase />}
      title={copy.title}
    >
      <PasswordFieldPreview />
    </ComponentPage>
  )
}
