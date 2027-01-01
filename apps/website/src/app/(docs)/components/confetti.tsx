import { ConfettiExamples } from '@/components/feedback/confetti/examples'
import { ConfettiShowcase } from '@/components/feedback/confetti/showcase'
import copy from '@/components/feedback/confetti/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
