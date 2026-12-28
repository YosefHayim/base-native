import copy from '@/copy/avatar.json'
import { ComponentPage } from '@/docs/component-page'
import { avatarPlayground } from '@/docs/playgrounds/avatar'
import { AvatarPreview } from '@/pages/avatar-preview'
import { AvatarShowcase } from '@/pages/avatar-showcase'

export function AvatarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={avatarPlayground}
      previewPath="/preview/avatar"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AvatarShowcase />}
      title={copy.title}
    >
      <AvatarPreview />
    </ComponentPage>
  )
}
