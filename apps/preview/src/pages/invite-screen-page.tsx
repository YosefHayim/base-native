import copy from '@/copy/invite-screen.json'
import { AccountPhone } from '@/docs/account-phone'
import { ComponentPage } from '@/docs/component-page'
import { inviteScreenPlayground } from '@/docs/playgrounds/invite-screen'
import { describeWords } from '@/docs/screen-words'

import { InviteScreenPreview } from './invite-screen-preview'

export function InviteScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={inviteScreenPlayground}
      previewPath="/preview/invite-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('InviteWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AccountPhone startsAt="invite" />}
      title={copy.title}
    >
      <InviteScreenPreview />
    </ComponentPage>
  )
}
