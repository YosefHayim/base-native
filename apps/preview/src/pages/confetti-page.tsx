import copy from '@/copy/confetti.json'
import { ComponentPage } from '@/docs/component-page'
import { ConfettiPreview } from '@/pages/confetti-preview'
import { ConfettiShowcase } from '@/pages/confetti-showcase'

export function ConfettiPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={null}
      previewPath="/preview/confetti"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ConfettiShowcase />}
      title={copy.title}
    >
      <ConfettiPreview />
    </ComponentPage>
  )
}
