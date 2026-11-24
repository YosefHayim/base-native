import copy from '@/copy/trace.json'
import { ComponentPage } from '@/docs/component-page'
import { TracePreview } from '@/pages/trace-preview'

export function TracePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/trace"
      title={copy.title}
    >
      <TracePreview />
    </ComponentPage>
  )
}
