// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/thinking-trail.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { thinkingTrailPlayground } from '@/docs/playgrounds/ai/thinking-trail'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ThinkingTrailExamples } from '@/examples/ai/thinking-trail-examples'
import { ThinkingTrailShowcase } from '@/examples/ai/thinking-trail-showcase'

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
