import { ForgotPassword } from 'base-native/forgot-password'

import copy from '@/copy/forgot-password.json'

export function ForgotPasswordPreview() {
  return <ForgotPassword labels={copy} step="askEmail" />
}
