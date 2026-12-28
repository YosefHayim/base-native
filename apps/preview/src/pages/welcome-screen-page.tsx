import copy from '@/copy/welcome-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { welcomeScreenPlayground } from '@/docs/playgrounds/welcome-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { FirstDaysFlow } from './first-days-flow'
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
      showcase={
        <ScreenPhone hint={copy.hint}>
          <FirstDaysFlow startsAt="welcome" />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <WelcomeScreenPreview />
    </ComponentPage>
  )
}
