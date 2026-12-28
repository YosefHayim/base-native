import copy from '@/copy/loading-cover.json'
import { ComponentPage } from '@/docs/component-page'
import { loadingCoverPlayground } from '@/docs/playgrounds/loading-cover'
import { LoadingCoverPreview } from '@/pages/loading-cover-preview'
import { LoadingCoverShowcase } from '@/pages/loading-cover-showcase'

export function LoadingCoverPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={loadingCoverPlayground}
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
