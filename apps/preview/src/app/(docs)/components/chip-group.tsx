import copy from '@/copy/chip-group.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { chipGroupPlayground } from '@/docs/playgrounds/chip-group'
import { ChipGroupExamples } from '@/pages/chip-group-examples'
import { ChipGroupShowcase } from '@/pages/chip-group-showcase'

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
