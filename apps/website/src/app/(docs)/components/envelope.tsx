// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { EnvelopeExamples } from '@/components/play/envelope/examples'
import { envelopePlayground } from '@/components/play/envelope/playground'
import { EnvelopeShowcase } from '@/components/play/envelope/showcase'
import copy from '@/components/play/envelope/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
