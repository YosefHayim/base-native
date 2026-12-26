import copy from '@/copy/menubar.json'
import { ComponentPage } from '@/docs/component-page'
import { MenubarPreview } from '@/pages/menubar-preview'
import { MenubarShowcase } from '@/pages/menubar-showcase'

export function MenubarPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/menubar"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MenubarShowcase />}
      title={copy.title}
    >
      <MenubarPreview />
    </ComponentPage>
  )
}
