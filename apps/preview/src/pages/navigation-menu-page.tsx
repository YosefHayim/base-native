import copy from '@/copy/navigation-menu.json'
import { ComponentPage } from '@/docs/component-page'
import { NavigationMenuPreview } from '@/pages/navigation-menu-preview'
import { NavigationMenuShowcase } from '@/pages/navigation-menu-showcase'

export function NavigationMenuPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/navigation-menu"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<NavigationMenuShowcase />}
      title={copy.title}
    >
      <NavigationMenuPreview />
    </ComponentPage>
  )
}
