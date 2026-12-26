import copy from '@/copy/drawer.json'
import { ComponentPage } from '@/docs/component-page'
import { DrawerPreview } from '@/pages/drawer-preview'
import { DrawerShowcase } from '@/pages/drawer-showcase'

export function DrawerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/drawer"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DrawerShowcase />}
      title={copy.title}
    >
      <DrawerPreview />
    </ComponentPage>
  )
}
