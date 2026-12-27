import copy from '@/copy/loading-cover.json'
import { ComponentPage } from '@/docs/component-page'
import { LoadingCoverPreview } from '@/pages/loading-cover-preview'
import { LoadingCoverShowcase } from '@/pages/loading-cover-showcase'

export function LoadingCoverPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/loading-cover"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<LoadingCoverShowcase />}
      title={copy.title}
    >
      <LoadingCoverPreview />
    </ComponentPage>
  )
}
