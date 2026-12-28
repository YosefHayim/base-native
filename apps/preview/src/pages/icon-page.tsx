import copy from '@/copy/icon.json'
import { ComponentPage } from '@/docs/component-page'
import { iconPlayground } from '@/docs/playgrounds/icon'
import { IconPreview } from '@/pages/icon-preview'
import { IconShowcase } from '@/pages/icon-showcase'

export function IconPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={iconPlayground}
      previewPath="/preview/icon"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<IconShowcase />}
      title={copy.title}
    >
      <IconPreview />
    </ComponentPage>
  )
}
