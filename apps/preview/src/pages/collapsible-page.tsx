import copy from '@/copy/collapsible.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { CollapsiblePreview } from '@/pages/collapsible-preview'

export function CollapsiblePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/collapsible"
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
      <CollapsiblePreview />
    </ComponentPage>
  )
}
