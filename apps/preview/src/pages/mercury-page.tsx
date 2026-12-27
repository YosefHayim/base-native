import copy from '@/copy/mercury.json'
import { ComponentPage } from '@/docs/component-page'
import { MercuryPreview } from '@/pages/mercury-preview'
import { MercuryShowcase } from '@/pages/mercury-showcase'

export function MercuryPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/mercury"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MercuryShowcase />}
      title={copy.title}
    >
      <MercuryPreview />
    </ComponentPage>
  )
}
