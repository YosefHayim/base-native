import copy from '@/copy/thinking-trail.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { thinkingTrailPlayground } from '@/docs/playgrounds/thinking-trail'
import { ThinkingTrailExamples } from '@/pages/thinking-trail-examples'
import { ThinkingTrailShowcase } from '@/pages/thinking-trail-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/thinking-trail',
    copy.description,
  )
}

export default function ThinkingTrailPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={thinkingTrailPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ThinkingTrailShowcase />}
      title={copy.title}
    >
      <ThinkingTrailExamples />
    </ComponentPage>
  )
}
