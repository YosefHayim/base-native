// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { PasswordFieldExamples } from '@/components/fields/password-field/examples'
import { passwordFieldPlayground } from '@/components/fields/password-field/playground'
import { PasswordFieldShowcase } from '@/components/fields/password-field/showcase'
import copy from '@/components/fields/password-field/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
