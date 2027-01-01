// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TraceExamples } from '@/components/ai/trace/examples'
import { tracePlayground } from '@/components/ai/trace/playground'
import { TraceShowcase } from '@/components/ai/trace/showcase'
import copy from '@/components/ai/trace/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/trace', copy.description)
}

export default function TracePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={tracePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TraceShowcase />}
      title={copy.title}
    >
      <TraceExamples />
    </ComponentPage>
  )
}
