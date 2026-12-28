import copy from '@/copy/thumb-menu.json'
import { ComponentPage } from '@/docs/component-page'
import { thumbMenuPlayground } from '@/docs/playgrounds/thumb-menu'
import { ThumbMenuPreview } from '@/pages/thumb-menu-preview'
import { ThumbMenuShowcase } from '@/pages/thumb-menu-showcase'

export function ThumbMenuPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={thumbMenuPlayground}
      previewPath="/preview/thumb-menu"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ThumbMenuShowcase />}
      title={copy.title}
    >
      <ThumbMenuPreview />
    </ComponentPage>
  )
}
