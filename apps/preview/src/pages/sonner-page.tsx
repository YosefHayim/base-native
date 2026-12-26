import copy from '@/copy/sonner.json'
import { ComponentPage } from '@/docs/component-page'
import { SonnerPreview } from '@/pages/sonner-preview'
import { SonnerShowcase } from '@/pages/sonner-showcase'

export function SonnerPage() {
  return (
    <ComponentPage
      showcase={<SonnerShowcase />}
      description={copy.description}
      previewPath="/preview/sonner"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <SonnerPreview />
    </ComponentPage>
  )
}
