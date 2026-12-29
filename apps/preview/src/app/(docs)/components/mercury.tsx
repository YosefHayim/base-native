import copy from '@/copy/mercury.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { mercuryPlayground } from '@/docs/playgrounds/mercury'
import { MercuryExamples } from '@/pages/mercury-examples'
import { MercuryShowcase } from '@/pages/mercury-showcase'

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
