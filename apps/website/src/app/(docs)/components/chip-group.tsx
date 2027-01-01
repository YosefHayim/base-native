// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ChipGroupExamples } from '@/components/choices/chip-group/examples'
import { chipGroupPlayground } from '@/components/choices/chip-group/playground'
import { ChipGroupShowcase } from '@/components/choices/chip-group/showcase'
import copy from '@/components/choices/chip-group/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/chip-group',
    copy.description,
  )
}

export default function ChipGroupPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={chipGroupPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ChipGroupShowcase />}
      title={copy.title}
    >
      <ChipGroupExamples />
    </ComponentPage>
  )
}
