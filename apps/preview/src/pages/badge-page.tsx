import copy from '@/copy/badge.json'
import { ComponentPage } from '@/docs/component-page'
import { BadgePreview } from '@/pages/badge-preview'

export function BadgePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/badge"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <BadgePreview />
    </ComponentPage>
  )
}
