// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/password-field.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { passwordFieldPlayground } from '@/docs/playgrounds/fields/password-field'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { PasswordFieldExamples } from '@/examples/fields/password-field-examples'
import { PasswordFieldShowcase } from '@/examples/fields/password-field-showcase'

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
