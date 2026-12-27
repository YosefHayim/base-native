import copy from '@/copy/streaming-text.json'
import { ComponentPage } from '@/docs/component-page'
import { StreamingTextPreview } from '@/pages/streaming-text-preview'
import { StreamingTextShowcase } from '@/pages/streaming-text-showcase'

export function StreamingTextPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/streaming-text"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<StreamingTextShowcase />}
      title={copy.title}
    >
      <StreamingTextPreview />
    </ComponentPage>
  )
}
