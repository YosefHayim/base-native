import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { SwitchPreview } from '@/pages/switch-preview'

export function SwitchPage() {
  return (
    <ComponentPage
      description={en.switchDescription}
      previewPath="/preview/switch"
      title={en.switchTitle}
    >
      <SwitchPreview />
    </ComponentPage>
  )
}
