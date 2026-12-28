import copy from '@/copy/welcome-screen.json'
import { AccountPhone } from '@/docs/account-phone'
import { ComponentPage } from '@/docs/component-page'
import { welcomeScreenPlayground } from '@/docs/playgrounds/welcome-screen'
import { describeWords } from '@/docs/screen-words'

import { WelcomeScreenPreview } from './welcome-screen-preview'

export function WelcomeScreenPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={welcomeScreenPlayground}
      previewPath="/preview/welcome-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('WelcomeWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AccountPhone startsAt="welcome" />}
      title={copy.title}
    >
      <WelcomeScreenPreview />
    </ComponentPage>
  )
}
