import copy from '@/copy/nav-bar.json'
import { ComponentPage } from '@/docs/component-page'
import { navBarPlayground } from '@/docs/playgrounds/nav-bar'
import { NavBarPreview } from '@/pages/nav-bar-preview'
import { NavBarShowcase } from '@/pages/nav-bar-showcase'

export function NavBarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={navBarPlayground}
      previewPath="/preview/nav-bar"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<NavBarShowcase />}
      title={copy.title}
    >
      <NavBarPreview />
    </ComponentPage>
  )
}
