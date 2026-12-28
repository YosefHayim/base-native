import copy from '@/copy/forgot-password-screen.json'
import { AccountPhone } from '@/docs/account-phone'
import { ComponentPage } from '@/docs/component-page'
import { forgotPasswordScreenPlayground } from '@/docs/playgrounds/forgot-password-screen'
import { describeWords } from '@/docs/screen-words'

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
      showcase={<AccountPhone startsAt="forgot-password" />}
      title={copy.title}
    >
      <ForgotPasswordScreenPreview />
    </ComponentPage>
  )
}
