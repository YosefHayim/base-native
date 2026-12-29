import copy from '@/copy/command.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { commandPlayground } from '@/docs/playgrounds/command'
import { CommandExamples } from '@/pages/command-examples'
import { CommandShowcase } from '@/pages/command-showcase'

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
