import { CheckEmailScreen } from 'touchmade/check-email-screen'

import copy from '@/copy/check-email-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { exampleApp } from '@/docs/example-app'
import { checkEmailScreenPlayground } from '@/docs/playgrounds/check-email-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { CheckEmailScreenPreview } from './check-email-screen-preview'

export function CheckEmailScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={checkEmailScreenPlayground}
      previewPath="/preview/check-email-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('CheckEmailWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={
        <ScreenPhone hint={copy.hint}>
          <CheckEmailScreen
            email={copy.email}
            mail={copy.mail}
            resendSeconds={3}
            onBack={exampleApp.opensAnotherScreen}
            onChangeEmail={exampleApp.opensAnotherScreen}
            onOpenMail={exampleApp.opensAnotherScreen}
            onResend={exampleApp.saysYes}
          />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <CheckEmailScreenPreview />
    </ComponentPage>
  )
}
