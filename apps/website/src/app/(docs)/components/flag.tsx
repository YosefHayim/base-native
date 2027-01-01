// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { FlagExamples } from '@/components/icons/flag/examples'
import { flagPlayground } from '@/components/icons/flag/playground'
import { FlagShowcase } from '@/components/icons/flag/showcase'
import copy from '@/components/icons/flag/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/flag', copy.description)
}

export default function FlagPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={flagPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FlagShowcase />}
      title={copy.title}
    >
      <FlagExamples />
    </ComponentPage>
  )
}
