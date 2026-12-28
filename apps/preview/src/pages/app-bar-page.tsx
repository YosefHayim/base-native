import copy from '@/copy/app-bar.json'
import { ComponentPage } from '@/docs/component-page'
import { appBarPlayground } from '@/docs/playgrounds/app-bar'
import { AppBarPreview } from '@/pages/app-bar-preview'
import { AppBarShowcase } from '@/pages/app-bar-showcase'

export function AppBarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={appBarPlayground}
      previewPath="/preview/app-bar"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AppBarShowcase />}
      title={copy.title}
    >
      <AppBarPreview />
    </ComponentPage>
  )
}
