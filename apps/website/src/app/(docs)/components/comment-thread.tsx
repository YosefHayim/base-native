// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { CommentThreadExamples } from '@/components/chat/comment-thread/examples'
import { commentThreadPlayground } from '@/components/chat/comment-thread/playground'
import { CommentThreadShowcase } from '@/components/chat/comment-thread/showcase'
import copy from '@/components/chat/comment-thread/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
