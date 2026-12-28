import copy from '@/copy/double-tap-like.json'
import { ComponentPage } from '@/docs/component-page'
import { doubleTapLikePlayground } from '@/docs/playgrounds/double-tap-like'
import { DoubleTapLikePreview } from '@/pages/double-tap-like-preview'
import { DoubleTapLikeShowcase } from '@/pages/double-tap-like-showcase'

export function DoubleTapLikePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={doubleTapLikePlayground}
      previewPath="/preview/double-tap-like"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DoubleTapLikeShowcase />}
      title={copy.title}
    >
      <DoubleTapLikePreview />
    </ComponentPage>
  )
}
