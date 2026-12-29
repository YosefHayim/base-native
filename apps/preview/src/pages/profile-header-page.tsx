import copy from '@/copy/profile-header.json'
import { ComponentPage } from '@/docs/component-page'
import { profileHeaderPlayground } from '@/docs/playgrounds/profile-header'
import { ProfileHeaderPreview } from '@/pages/profile-header-preview'
import { ProfileHeaderShowcase } from '@/pages/profile-header-showcase'

export function ProfileHeaderPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={profileHeaderPlayground}
      previewPath="/preview/profile-header"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ProfileHeaderShowcase />}
      title={copy.title}
    >
      <ProfileHeaderPreview />
    </ComponentPage>
  )
}
