import copy from '@/copy/comment-thread.json'
import { ComponentPage } from '@/docs/component-page'
import { CommentThreadPreview } from '@/pages/comment-thread-preview'
import { CommentThreadShowcase } from '@/pages/comment-thread-showcase'

export function CommentThreadPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/comment-thread"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CommentThreadShowcase />}
      title={copy.title}
    >
      <CommentThreadPreview />
    </ComponentPage>
  )
}
