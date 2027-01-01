// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { PillPackExamples } from '@/components/play/pill-pack/examples'
import { pillPackPlayground } from '@/components/play/pill-pack/playground'
import { PillPackShowcase } from '@/components/play/pill-pack/showcase'
import copy from '@/components/play/pill-pack/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/pill-pack',
    copy.description,
  )
}

export default function PillPackPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={pillPackPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PillPackShowcase />}
      title={copy.title}
    >
      <PillPackExamples />
    </ComponentPage>
  )
}
