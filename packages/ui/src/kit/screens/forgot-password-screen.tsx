import { ForgotPasswordScreen } from 'touchmade/forgot-password-screen'

import { sendPasswordLink } from '../data/forgot-password-screen'
import type { KitScreenProps } from '../kit-types'

export function ForgotPasswordPage({ insets, goBack }: KitScreenProps) {
  return (
    <ForgotPasswordScreen
      autoFocus={false}
      insets={insets}
      onBack={goBack}
      onSend={sendPasswordLink}
    />
  )
}
