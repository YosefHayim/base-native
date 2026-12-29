import copy from '@/copy/avatar.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { avatarPlayground } from '@/docs/playgrounds/avatar'
import { AvatarExamples } from '@/pages/avatar-examples'
import { AvatarShowcase } from '@/pages/avatar-showcase'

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
