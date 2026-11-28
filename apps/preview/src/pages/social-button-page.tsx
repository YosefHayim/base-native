import copy from '@/copy/social-button.json'
import { ComponentPage } from '@/docs/component-page'
import { SocialButtonPreview } from '@/pages/social-button-preview'

export function SocialButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/social-button"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <SocialButtonPreview />
    </ComponentPage>
  )
}
