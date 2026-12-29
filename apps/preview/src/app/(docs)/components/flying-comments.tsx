import copy from '@/copy/flying-comments.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { flyingCommentsPlayground } from '@/docs/playgrounds/flying-comments'
import { FlyingCommentsExamples } from '@/pages/flying-comments-examples'
import { FlyingCommentsShowcase } from '@/pages/flying-comments-showcase'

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
