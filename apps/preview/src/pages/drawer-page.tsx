import copy from '@/copy/drawer.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { DrawerPreview } from '@/pages/drawer-preview'

export function DrawerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/drawer"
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
      <DrawerPreview />
    </ComponentPage>
  )
}
