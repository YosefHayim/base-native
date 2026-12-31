// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/flying-comments.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { flyingCommentsPlayground } from '@/docs/playgrounds/chat/flying-comments'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { FlyingCommentsExamples } from '@/examples/chat/flying-comments-examples'
import { FlyingCommentsShowcase } from '@/examples/chat/flying-comments-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/flying-comments',
    copy.description,
  )
}

export default function FlyingCommentsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={flyingCommentsPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FlyingCommentsShowcase />}
      title={copy.title}
    >
      <FlyingCommentsExamples />
    </ComponentPage>
  )
}
