import { writeControlMetadata } from '@/docs/page-metadata'
import { SignUpScreenPage } from '@/pages/sign-up-screen-page'

export function generateMetadata() {
  return writeControlMetadata('Sign up screen', '/components/sign-up-screen')
}

export default function SignUpScreenRoute() {
  return <SignUpScreenPage />
}
