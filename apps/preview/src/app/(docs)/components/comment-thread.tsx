import copy from '@/copy/comment-thread.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { commentThreadPlayground } from '@/docs/playgrounds/comment-thread'
import { CommentThreadExamples } from '@/pages/comment-thread-examples'
import { CommentThreadShowcase } from '@/pages/comment-thread-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/comment-thread',
    copy.description,
  )
}

export default function CommentThreadPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={commentThreadPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CommentThreadShowcase />}
      title={copy.title}
    >
      <CommentThreadExamples />
    </ComponentPage>
  )
}
