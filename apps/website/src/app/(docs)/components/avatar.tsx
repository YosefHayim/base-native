// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { AvatarExamples } from '@/components/people/avatar/examples'
import { avatarPlayground } from '@/components/people/avatar/playground'
import { AvatarShowcase } from '@/components/people/avatar/showcase'
import copy from '@/components/people/avatar/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
