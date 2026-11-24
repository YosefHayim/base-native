import copy from '@/copy/trace.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { TracePreview } from '@/pages/trace-preview'

export function TracePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/trace"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <TracePreview />
    </ComponentPage>
  )
}
