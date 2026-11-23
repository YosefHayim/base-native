import { ComponentPage } from '@/docs/component-page'
import { KbdPreview } from '@/pages/kbd-preview'

import copy from '@/copy/kbd.json'

export function KbdPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/kbd"
      title={copy.title}
    >
      <KbdPreview />
    </ComponentPage>
  )
}
