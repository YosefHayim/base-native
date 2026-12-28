import copy from '@/copy/menubar.json'
import { ComponentPage } from '@/docs/component-page'
import { menubarPlayground } from '@/docs/playgrounds/menubar'
import { MenubarPreview } from '@/pages/menubar-preview'
import { MenubarShowcase } from '@/pages/menubar-showcase'

export function MenubarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={menubarPlayground}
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
