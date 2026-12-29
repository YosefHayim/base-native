import copy from '@/copy/identity-check-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { identityCheckScreenPlayground } from '@/docs/playgrounds/identity-check-screen'
import { describeWords } from '@/docs/screen-words'
import { IdentityCheckScreenExamples } from '@/pages/identity-check-screen-examples'
import { IdentityCheckScreenShowcase } from '@/pages/identity-check-screen-showcase'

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
