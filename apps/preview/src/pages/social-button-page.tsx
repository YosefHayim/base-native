import copy from '@/copy/social-button.json'
import { ComponentPage } from '@/docs/component-page'
import { SocialButtonPreview } from '@/pages/social-button-preview'

export function SocialButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/social-button"
      title={copy.title}
    >
      <SocialButtonPreview />
    </ComponentPage>
  )
}
