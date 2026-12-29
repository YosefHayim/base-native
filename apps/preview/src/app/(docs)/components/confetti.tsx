import copy from '@/copy/confetti.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ConfettiExamples } from '@/examples/feedback/confetti-examples'
import { ConfettiShowcase } from '@/examples/feedback/confetti-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/confetti',
    copy.description,
  )
}

export default function ConfettiPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={null}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ConfettiShowcase />}
      title={copy.title}
    >
      <ConfettiExamples />
    </ComponentPage>
  )
}
