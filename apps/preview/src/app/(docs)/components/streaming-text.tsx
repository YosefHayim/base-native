import copy from '@/copy/streaming-text.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { streamingTextPlayground } from '@/docs/playgrounds/streaming-text'
import { StreamingTextExamples } from '@/pages/streaming-text-examples'
import { StreamingTextShowcase } from '@/pages/streaming-text-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/streaming-text',
    copy.description,
  )
}

export default function StreamingTextPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={streamingTextPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<StreamingTextShowcase />}
      title={copy.title}
    >
      <StreamingTextExamples />
    </ComponentPage>
  )
}
