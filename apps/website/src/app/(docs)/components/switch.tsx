// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SwitchExamples } from '@/components/choices/switch/examples'
import { switchPlayground } from '@/components/choices/switch/playground'
import { SwitchShowcase } from '@/components/choices/switch/showcase'
import copy from '@/components/choices/switch/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/switch',
    copy.description,
  )
}

export default function SwitchPage() {
  return (
    <ComponentPage
      askedQuestions={copy.askedQuestions}
      description={copy.description}
      playground={switchPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SwitchShowcase />}
      title={copy.title}
    >
      <SwitchExamples />
    </ComponentPage>
  )
}
