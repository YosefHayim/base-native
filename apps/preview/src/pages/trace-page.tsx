import { ComponentPage } from '@/docs/component-page'
import { TracePreview } from '@/pages/trace-preview'

import copy from '@/copy/trace.json'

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
