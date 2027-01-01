// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { DotExamples } from '@/components/words-and-labels/dot/examples'
import { dotPlayground } from '@/components/words-and-labels/dot/playground'
import { DotShowcase } from '@/components/words-and-labels/dot/showcase'
import copy from '@/components/words-and-labels/dot/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/dot', copy.description)
}

export default function DotPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={dotPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DotShowcase />}
      title={copy.title}
    >
      <DotExamples />
    </ComponentPage>
  )
}
