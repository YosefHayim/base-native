import copy from '@/copy/trace.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { tracePlayground } from '@/docs/playgrounds/trace'
import { TraceExamples } from '@/pages/trace-examples'
import { TraceShowcase } from '@/pages/trace-showcase'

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
