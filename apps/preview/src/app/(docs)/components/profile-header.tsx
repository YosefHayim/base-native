// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/profile-header.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { profileHeaderPlayground } from '@/docs/playgrounds/layout/profile-header'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ProfileHeaderExamples } from '@/examples/layout/profile-header-examples'
import { ProfileHeaderShowcase } from '@/examples/layout/profile-header-showcase'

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
