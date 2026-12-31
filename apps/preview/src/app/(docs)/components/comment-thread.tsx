// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/comment-thread.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { commentThreadPlayground } from '@/docs/playgrounds/chat/comment-thread'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { CommentThreadExamples } from '@/examples/chat/comment-thread-examples'
import { CommentThreadShowcase } from '@/examples/chat/comment-thread-showcase'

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
