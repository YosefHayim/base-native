import copy from '@/copy/kbd.json'
import { ComponentPage } from '@/docs/component-page'
import { KbdPreview } from '@/pages/kbd-preview'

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
