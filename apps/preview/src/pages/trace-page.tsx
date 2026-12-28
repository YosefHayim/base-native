import copy from '@/copy/trace.json'
import { ComponentPage } from '@/docs/component-page'
import { tracePlayground } from '@/docs/playgrounds/trace'
import { TracePreview } from '@/pages/trace-preview'
import { TraceShowcase } from '@/pages/trace-showcase'

export function TracePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={tracePlayground}
      previewPath="/preview/trace"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TraceShowcase />}
      title={copy.title}
    >
      <TracePreview />
    </ComponentPage>
  )
}
