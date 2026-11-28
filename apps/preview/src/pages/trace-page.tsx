import copy from '@/copy/trace.json'
import { ComponentPage } from '@/docs/component-page'
import { TracePreview } from '@/pages/trace-preview'

export function TracePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/trace"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <TracePreview />
    </ComponentPage>
  )
}
