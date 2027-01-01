// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SplitButtonExamples } from '@/components/buttons/split-button/examples'
import { splitButtonPlayground } from '@/components/buttons/split-button/playground'
import { SplitButtonShowcase } from '@/components/buttons/split-button/showcase'
import copy from '@/components/buttons/split-button/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/split-button',
    copy.description,
  )
}

export default function SplitButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={splitButtonPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SplitButtonShowcase />}
      title={copy.title}
    >
      <SplitButtonExamples />
    </ComponentPage>
  )
}
