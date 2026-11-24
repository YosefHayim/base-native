import copy from '@/copy/menubar.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { MenubarPreview } from '@/pages/menubar-preview'

export function MenubarPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/menubar"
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
      <MenubarPreview />
    </ComponentPage>
  )
}
