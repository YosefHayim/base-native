import copy from '@/copy/envelope.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { envelopePlayground } from '@/docs/playgrounds/envelope'
import { EnvelopeExamples } from '@/pages/envelope-examples'
import { EnvelopeShowcase } from '@/pages/envelope-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/envelope',
    copy.description,
  )
}

export default function EnvelopePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={envelopePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<EnvelopeShowcase />}
      title={copy.title}
    >
      <EnvelopeExamples />
    </ComponentPage>
  )
}
