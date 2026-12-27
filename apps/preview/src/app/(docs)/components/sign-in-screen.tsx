import { writeControlMetadata } from '@/docs/page-metadata'
import { SignInScreenPage } from '@/pages/sign-in-screen-page'

export function generateMetadata() {
  return writeControlMetadata('Sign in screen', '/components/sign-in-screen')
}

export default function SignInScreenRoute() {
  return <SignInScreenPage />
}
