// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/envelope.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { envelopePlayground } from '@/docs/playgrounds/play/envelope'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { EnvelopeExamples } from '@/examples/play/envelope-examples'
import { EnvelopeShowcase } from '@/examples/play/envelope-showcase'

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
