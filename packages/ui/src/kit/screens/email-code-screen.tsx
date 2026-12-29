import { EmailCodeScreen } from 'touchmade/email-code-screen'

import {
  checkEmailCode,
  readEmail,
  sendNewCode,
} from '../data/email-code-screen'
import type { KitScreenProps } from '../kit-types'

export function EmailCodePage({ insets, openScreen, goBack }: KitScreenProps) {
  async function handleCheck(code: string) {
    const problem = await checkEmailCode(code)

    if (problem == null) {
      openScreen('questions-screen')
    }

    return problem
  }

  return (
    <EmailCodeScreen
      autoFocus={false}
      email={readEmail()}
      insets={insets}
      onBack={goBack}
      onCheck={handleCheck}
      onResend={sendNewCode}
    />
  )
}
