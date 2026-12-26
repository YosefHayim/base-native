import copy from '@/copy/separator.json'
import { ComponentPage } from '@/docs/component-page'
import { SeparatorPreview } from '@/pages/separator-preview'
import { SeparatorShowcase } from '@/pages/separator-showcase'

export function SeparatorPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/separator"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SeparatorShowcase />}
      title={copy.title}
    >
      <SeparatorPreview />
    </ComponentPage>
  )
}
