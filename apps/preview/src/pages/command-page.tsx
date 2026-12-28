import copy from '@/copy/command.json'
import { ComponentPage } from '@/docs/component-page'
import { commandPlayground } from '@/docs/playgrounds/command'
import { CommandPreview } from '@/pages/command-preview'
import { CommandShowcase } from '@/pages/command-showcase'

export function CommandPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={commandPlayground}
      previewPath="/preview/command"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CommandShowcase />}
      title={copy.title}
    >
      <CommandPreview />
    </ComponentPage>
  )
}
