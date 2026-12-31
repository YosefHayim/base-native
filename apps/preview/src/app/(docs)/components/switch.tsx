// Written by `pnpm --filter preview facts`. Take this line out to change the page by hand.
import copy from '@/copy/switch.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { switchPlayground } from '@/docs/playgrounds/choices/switch'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SwitchExamples } from '@/examples/choices/switch-examples'
import { SwitchShowcase } from '@/examples/choices/switch-showcase'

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
