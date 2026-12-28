import copy from '@/copy/floating-toolbar.json'
import { ComponentPage } from '@/docs/component-page'
import { FloatingToolbarPreview } from '@/pages/floating-toolbar-preview'
import { FloatingToolbarShowcase } from '@/pages/floating-toolbar-showcase'

export function FloatingToolbarPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/floating-toolbar"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FloatingToolbarShowcase />}
      title={copy.title}
    >
      <FloatingToolbarPreview />
    </ComponentPage>
  )
}
