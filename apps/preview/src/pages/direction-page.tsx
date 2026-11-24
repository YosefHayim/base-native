import { ComponentPage } from '@/docs/component-page'
import { DirectionPreview } from '@/pages/direction-preview'

import copy from '@/copy/direction.json'

export function DirectionPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/direction"
      title={copy.title}
    >
      <DirectionPreview />
    </ComponentPage>
  )
}
