import copy from '@/copy/forgot-password-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { forgotPasswordScreenPlayground } from '@/docs/playgrounds/forgot-password-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { AccountFlow } from './account-flow'
import { ForgotPasswordScreenPreview } from './forgot-password-screen-preview'

export function ForgotPasswordScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={forgotPasswordScreenPlayground}
      previewPath="/preview/forgot-password-screen"
      reference={{
        apiRows: [
          ...copy.api,
          ...describeWords('ForgotPasswordWords', copy.words),
        ],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={
        <ScreenPhone hint={copy.hint}>
          <AccountFlow startsAt="forgot-password" />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <ForgotPasswordScreenPreview />
    </ComponentPage>
  )
}
