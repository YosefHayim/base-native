import copy from '@/copy/command.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { CommandPreview } from '@/pages/command-preview'

export function CommandPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/command"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <CommandPreview />
    </ComponentPage>
  )
}
