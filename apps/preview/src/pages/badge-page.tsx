import copy from '@/copy/badge.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { BadgePreview } from '@/pages/badge-preview'

export function BadgePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/badge"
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
      <BadgePreview />
    </ComponentPage>
  )
}
