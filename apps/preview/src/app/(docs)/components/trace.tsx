// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/trace.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { tracePlayground } from '@/docs/playgrounds/ai/trace'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TraceExamples } from '@/examples/ai/trace-examples'
import { TraceShowcase } from '@/examples/ai/trace-showcase'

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
