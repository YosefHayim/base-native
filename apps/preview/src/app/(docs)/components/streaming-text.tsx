// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/streaming-text.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { streamingTextPlayground } from '@/docs/playgrounds/ai/streaming-text'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { StreamingTextExamples } from '@/examples/ai/streaming-text-examples'
import { StreamingTextShowcase } from '@/examples/ai/streaming-text-showcase'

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
