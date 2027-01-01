// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { CommandExamples } from '@/components/overlays/command/examples'
import { commandPlayground } from '@/components/overlays/command/playground'
import { CommandShowcase } from '@/components/overlays/command/showcase'
import copy from '@/components/overlays/command/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/command',
    copy.description,
  )
}

export default function CommandPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={commandPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CommandShowcase />}
      title={copy.title}
    >
      <CommandExamples />
    </ComponentPage>
  )
}
