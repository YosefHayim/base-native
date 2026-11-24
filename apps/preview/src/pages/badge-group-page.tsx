import copy from '@/copy/badge-group.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { BadgeGroupPreview } from '@/pages/badge-group-preview'

export function BadgeGroupPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/badge-group"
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
      <BadgeGroupPreview />
    </ComponentPage>
  )
}
