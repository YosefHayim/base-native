import copy from '@/copy/avatar.json'
import { ComponentPage } from '@/docs/component-page'
import { AvatarPreview } from '@/pages/avatar-preview'

export function AvatarPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/avatar"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <AvatarPreview />
    </ComponentPage>
  )
}
