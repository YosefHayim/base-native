import copy from '@/copy/play-button.json'
import { ComponentPage } from '@/docs/component-page'
import { PlayButtonPreview } from '@/pages/play-button-preview'

export function PlayButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/play-button"
      title={copy.title}
    >
      <PlayButtonPreview />
    </ComponentPage>
  )
}
