import copy from '@/copy/profile-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { profileScreenPlayground } from '@/docs/playgrounds/profile-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { ProfileFlow } from './profile-flow'
import { ProfileScreenPreview } from './profile-screen-preview'

export function ProfileScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={profileScreenPlayground}
      previewPath="/preview/profile-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('ProfileWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={
        <ScreenPhone hint={copy.hint}>
          <ProfileFlow startsAt="profile" />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <ProfileScreenPreview />
    </ComponentPage>
  )
}
