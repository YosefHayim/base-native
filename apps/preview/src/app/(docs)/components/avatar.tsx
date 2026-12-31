// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/avatar.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { avatarPlayground } from '@/docs/playgrounds/people/avatar'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AvatarExamples } from '@/examples/people/avatar-examples'
import { AvatarShowcase } from '@/examples/people/avatar-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/avatar',
    copy.description,
  )
}

export default function AvatarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={avatarPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AvatarShowcase />}
      title={copy.title}
    >
      <AvatarExamples />
    </ComponentPage>
  )
}
