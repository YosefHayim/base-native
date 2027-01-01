// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { PunchCardExamples } from '@/components/play/punch-card/examples'
import { punchCardPlayground } from '@/components/play/punch-card/playground'
import { PunchCardShowcase } from '@/components/play/punch-card/showcase'
import copy from '@/components/play/punch-card/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/punch-card',
    copy.description,
  )
}

export default function PunchCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={punchCardPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PunchCardShowcase />}
      title={copy.title}
    >
      <PunchCardExamples />
    </ComponentPage>
  )
}
