// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/chip-group.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { chipGroupPlayground } from '@/docs/playgrounds/choices/chip-group'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ChipGroupExamples } from '@/examples/choices/chip-group-examples'
import { ChipGroupShowcase } from '@/examples/choices/chip-group-showcase'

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
