import copy from '@/copy/password-field.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { passwordFieldPlayground } from '@/docs/playgrounds/password-field'
import { PasswordFieldExamples } from '@/pages/password-field-examples'
import { PasswordFieldShowcase } from '@/pages/password-field-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/password-field',
    copy.description,
  )
}

export default function PasswordFieldPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={passwordFieldPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PasswordFieldShowcase />}
      title={copy.title}
    >
      <PasswordFieldExamples />
    </ComponentPage>
  )
}
