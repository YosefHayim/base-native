import copy from '@/copy/social-button.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { socialButtonPlayground } from '@/docs/playgrounds/social-button'
import { SocialButtonPreview } from '@/pages/social-button-preview'
import { SocialButtonShowcase } from '@/pages/social-button-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/social-button',
    copy.description,
  )
}

export default function SocialButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={socialButtonPlayground}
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
