import copy from '@/copy/flag.json'
import { ComponentPage } from '@/docs/component-page'
import { FlagPreview } from '@/pages/flag-preview'

export function FlagPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/flag"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <FlagPreview />
    </ComponentPage>
  )
}
