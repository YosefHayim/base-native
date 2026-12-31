// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/mercury.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { mercuryPlayground } from '@/docs/playgrounds/ai/mercury'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MercuryExamples } from '@/examples/ai/mercury-examples'
import { MercuryShowcase } from '@/examples/ai/mercury-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/mercury',
    copy.description,
  )
}

export default function MercuryPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={mercuryPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MercuryShowcase />}
      title={copy.title}
    >
      <MercuryExamples />
    </ComponentPage>
  )
}
