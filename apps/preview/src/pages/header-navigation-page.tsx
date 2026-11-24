import copy from '@/copy/header-navigation.json'
import { ComponentPage } from '@/docs/component-page'
import { HeaderNavigationPreview } from '@/pages/header-navigation-preview'

export function HeaderNavigationPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/header-navigation"
      title={copy.title}
    >
      <HeaderNavigationPreview />
    </ComponentPage>
  )
}
