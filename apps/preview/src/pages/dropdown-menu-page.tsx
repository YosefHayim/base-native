import copy from '@/copy/dropdown-menu.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { DropdownMenuPreview } from '@/pages/dropdown-menu-preview'

export function DropdownMenuPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/dropdown-menu"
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
      <DropdownMenuPreview />
    </ComponentPage>
  )
}
