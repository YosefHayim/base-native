import copy from '@/copy/hover-card.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { HoverCardPreview } from '@/pages/hover-card-preview'

export function HoverCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/hover-card"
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
      <HoverCardPreview />
    </ComponentPage>
  )
}
