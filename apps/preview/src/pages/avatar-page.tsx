import { ComponentPage } from '@/docs/component-page'
import { AvatarPreview } from '@/pages/avatar-preview'

import copy from '@/copy/avatar.json'

export function AvatarPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/avatar"
      title={copy.title}
    >
      <AvatarPreview />
    </ComponentPage>
  )
}
