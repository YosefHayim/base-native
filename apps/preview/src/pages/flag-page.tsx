import copy from '@/copy/flag.json'
import { ComponentPage } from '@/docs/component-page'
import { FlagPreview } from '@/pages/flag-preview'
import { FlagShowcase } from '@/pages/flag-showcase'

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
      showcase={<FlagShowcase />}
      title={copy.title}
    >
      <FlagPreview />
    </ComponentPage>
  )
}
