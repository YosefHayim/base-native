import { IdentityCheckScreenExamples } from '@/components/screens/identity-check-screen/examples'
import { identityCheckScreenPlayground } from '@/components/screens/identity-check-screen/playground'
import { IdentityCheckScreenShowcase } from '@/components/screens/identity-check-screen/showcase'
import copy from '@/components/screens/identity-check-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/identity-check-screen',
    copy.description,
  )
}

export default function IdentityCheckScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={identityCheckScreenPlayground}
      reference={{
        apiRows: [
          ...copy.api,
          ...describeWords('IdentityCheckWords', copy.words),
        ],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
        installStep: copy.hideStep,
      }}
      showcase={<IdentityCheckScreenShowcase />}
      title={copy.title}
    >
      <IdentityCheckScreenExamples />
    </ComponentPage>
  )
}
