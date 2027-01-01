// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { MercuryExamples } from '@/components/ai/mercury/examples'
import { mercuryPlayground } from '@/components/ai/mercury/playground'
import { MercuryShowcase } from '@/components/ai/mercury/showcase'
import copy from '@/components/ai/mercury/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
