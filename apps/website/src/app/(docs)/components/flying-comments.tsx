// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { FlyingCommentsExamples } from '@/components/chat/flying-comments/examples'
import { flyingCommentsPlayground } from '@/components/chat/flying-comments/playground'
import { FlyingCommentsShowcase } from '@/components/chat/flying-comments/showcase'
import copy from '@/components/chat/flying-comments/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
