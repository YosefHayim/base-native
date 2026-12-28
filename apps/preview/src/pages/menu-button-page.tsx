import copy from '@/copy/menu-button.json'
import { ComponentPage } from '@/docs/component-page'
import { MenuButtonPreview } from '@/pages/menu-button-preview'
import { MenuButtonShowcase } from '@/pages/menu-button-showcase'

export function MenuButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/menu-button"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MenuButtonShowcase />}
      title={copy.title}
    >
      <MenuButtonPreview />
    </ComponentPage>
  )
}
