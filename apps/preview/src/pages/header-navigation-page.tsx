import copy from '@/copy/header-navigation.json'
import { ComponentPage } from '@/docs/component-page'
import { headerNavigationPlayground } from '@/docs/playgrounds/header-navigation'
import { HeaderNavigationPreview } from '@/pages/header-navigation-preview'
import { HeaderNavigationShowcase } from '@/pages/header-navigation-showcase'

export function HeaderNavigationPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={headerNavigationPlayground}
      previewPath="/preview/header-navigation"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<HeaderNavigationShowcase />}
      title={copy.title}
    >
      <HeaderNavigationPreview />
    </ComponentPage>
  )
}
