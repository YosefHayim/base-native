import copy from '@/copy/navigation-menu.json'
import { ComponentPage } from '@/docs/component-page'
import { NavigationMenuPreview } from '@/pages/navigation-menu-preview'

export function NavigationMenuPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/navigation-menu"
      title={copy.title}
    >
      <NavigationMenuPreview />
    </ComponentPage>
  )
}
