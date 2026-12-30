// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/social-button.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { socialButtonPlayground } from '@/docs/playgrounds/buttons/social-button'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SocialButtonExamples } from '@/examples/buttons/social-button-examples'
import { SocialButtonShowcase } from '@/examples/buttons/social-button-showcase'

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
