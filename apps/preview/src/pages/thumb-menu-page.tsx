import copy from '@/copy/thumb-menu.json'
import { ComponentPage } from '@/docs/component-page'
import { ThumbMenuPreview } from '@/pages/thumb-menu-preview'
import { ThumbMenuShowcase } from '@/pages/thumb-menu-showcase'

export function ThumbMenuPage() {
  return (
    <ComponentPage
      description={copy.description}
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
