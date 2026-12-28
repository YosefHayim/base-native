import copy from '@/copy/navigation-menu.json'
import { ComponentPage } from '@/docs/component-page'
import { navigationMenuPlayground } from '@/docs/playgrounds/navigation-menu'
import { NavigationMenuPreview } from '@/pages/navigation-menu-preview'
import { NavigationMenuShowcase } from '@/pages/navigation-menu-showcase'

export function NavigationMenuPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={navigationMenuPlayground}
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
