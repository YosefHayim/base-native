import copy from '@/copy/identity-check-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { identityCheckScreenPlayground } from '@/docs/playgrounds/screens/identity-check-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { IdentityCheckScreenExamples } from '@/examples/screens/identity-check-screen-examples'
import { IdentityCheckScreenShowcase } from '@/examples/screens/identity-check-screen-showcase'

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
