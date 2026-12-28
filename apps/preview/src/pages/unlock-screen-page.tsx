import copy from '@/copy/unlock-screen.json'
import { AccountPhone } from '@/docs/account-phone'
import { ComponentPage } from '@/docs/component-page'
import { unlockScreenPlayground } from '@/docs/playgrounds/unlock-screen'
import { describeWords } from '@/docs/screen-words'

import { UnlockScreenPreview } from './unlock-screen-preview'

export function UnlockScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={unlockScreenPlayground}
      previewPath="/preview/unlock-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('UnlockWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AccountPhone startsAt="unlock" />}
      title={copy.title}
    >
      <UnlockScreenPreview />
    </ComponentPage>
  )
}
