import { ComponentPage } from '@/docs/component-page'
import { SonnerPreview } from '@/pages/sonner-preview'

import copy from '@/copy/sonner.json'

export function SonnerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/sonner"
      title={copy.title}
    >
      <SonnerPreview />
    </ComponentPage>
  )
}
