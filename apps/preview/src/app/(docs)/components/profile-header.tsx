import copy from '@/copy/profile-header.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { profileHeaderPlayground } from '@/docs/playgrounds/profile-header'
import { ProfileHeaderExamples } from '@/pages/profile-header-examples'
import { ProfileHeaderShowcase } from '@/pages/profile-header-showcase'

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
