import copy from '@/copy/social-button.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { SocialButtonPreview } from '@/pages/social-button-preview'

export function SocialButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/social-button"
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
      <SocialButtonPreview />
    </ComponentPage>
  )
}
