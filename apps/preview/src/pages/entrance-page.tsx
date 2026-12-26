import copy from '@/copy/entrance.json'
import { ComponentPage } from '@/docs/component-page'
import { EntrancePreview } from '@/pages/entrance-preview'
import { EntranceShowcase } from '@/pages/entrance-showcase'

export function EntrancePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/entrance"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<EntranceShowcase />}
      title={copy.title}
    >
      <EntrancePreview />
    </ComponentPage>
  )
}
