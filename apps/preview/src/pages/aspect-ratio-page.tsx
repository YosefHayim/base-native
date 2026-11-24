import { ComponentPage } from '@/docs/component-page'
import { AspectRatioPreview } from '@/pages/aspect-ratio-preview'

import copy from '@/copy/aspect-ratio.json'

export function AspectRatioPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/aspect-ratio"
      title={copy.title}
    >
      <AspectRatioPreview />
    </ComponentPage>
  )
}
