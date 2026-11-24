import { ComponentPage } from '@/docs/component-page'
import copy from '@/copy/toggle.json'
import { TogglePreview } from '@/pages/toggle-preview'

export function TogglePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/toggle"
      title={copy.title}
    >
      <TogglePreview />
    </ComponentPage>
  )
}
