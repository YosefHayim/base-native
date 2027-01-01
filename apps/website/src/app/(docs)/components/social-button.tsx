// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SocialButtonExamples } from '@/components/buttons/social-button/examples'
import { socialButtonPlayground } from '@/components/buttons/social-button/playground'
import { SocialButtonShowcase } from '@/components/buttons/social-button/showcase'
import copy from '@/components/buttons/social-button/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
      <SocialButtonExamples />
    </ComponentPage>
  )
}
