// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ProfileHeaderExamples } from '@/components/layout/profile-header/examples'
import { profileHeaderPlayground } from '@/components/layout/profile-header/playground'
import { ProfileHeaderShowcase } from '@/components/layout/profile-header/showcase'
import copy from '@/components/layout/profile-header/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/profile-header',
    copy.description,
  )
}

export default function ProfileHeaderPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={profileHeaderPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ProfileHeaderShowcase />}
      title={copy.title}
    >
      <ProfileHeaderExamples />
    </ComponentPage>
  )
}
