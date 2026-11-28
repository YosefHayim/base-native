import copy from '@/copy/badge-group.json'
import { ComponentPage } from '@/docs/component-page'
import { BadgeGroupPreview } from '@/pages/badge-group-preview'

export function BadgeGroupPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/badge-group"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <BadgeGroupPreview />
    </ComponentPage>
  )
}
