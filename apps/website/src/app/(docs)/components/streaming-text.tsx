// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { StreamingTextExamples } from '@/components/ai/streaming-text/examples'
import { streamingTextPlayground } from '@/components/ai/streaming-text/playground'
import { StreamingTextShowcase } from '@/components/ai/streaming-text/showcase'
import copy from '@/components/ai/streaming-text/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
