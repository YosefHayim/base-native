// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/command.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { commandPlayground } from '@/docs/playgrounds/overlays/command'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { CommandExamples } from '@/examples/overlays/command-examples'
import { CommandShowcase } from '@/examples/overlays/command-showcase'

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
