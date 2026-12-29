import copy from '@/copy/flying-comments.json'
import { ComponentPage } from '@/docs/component-page'
import { flyingCommentsPlayground } from '@/docs/playgrounds/flying-comments'
import { FlyingCommentsPreview } from '@/pages/flying-comments-preview'
import { FlyingCommentsShowcase } from '@/pages/flying-comments-showcase'

export function FlyingCommentsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={flyingCommentsPlayground}
      previewPath="/preview/flying-comments"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FlyingCommentsShowcase />}
      title={copy.title}
    >
      <FlyingCommentsPreview />
    </ComponentPage>
  )
}
