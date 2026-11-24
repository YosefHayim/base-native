import copy from '@/copy/context-menu.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { ContextMenuPreview } from '@/pages/context-menu-preview'

export function ContextMenuPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/context-menu"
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
      <ContextMenuPreview />
    </ComponentPage>
  )
}
