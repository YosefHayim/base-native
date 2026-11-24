import copy from '@/copy/avatar.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { AvatarPreview } from '@/pages/avatar-preview'

export function AvatarPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/avatar"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <AvatarPreview />
    </ComponentPage>
  )
}
