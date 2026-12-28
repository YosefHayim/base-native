import copy from '@/copy/social-button.json'
import { ComponentPage } from '@/docs/component-page'
import { socialButtonPlayground } from '@/docs/playgrounds/social-button'
import { SocialButtonPreview } from '@/pages/social-button-preview'
import { SocialButtonShowcase } from '@/pages/social-button-showcase'

export function SocialButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={socialButtonPlayground}
      previewPath="/preview/social-button"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SocialButtonShowcase />}
      title={copy.title}
    >
      <SocialButtonPreview />
    </ComponentPage>
  )
}
