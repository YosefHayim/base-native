import { writeControlMetadata } from '@/docs/page-metadata'
import { ForgotPasswordScreenPage } from '@/pages/forgot-password-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Forgot password screen',
    '/components/forgot-password-screen',
  )
}

export default function ForgotPasswordScreenRoute() {
  return <ForgotPasswordScreenPage />
}
