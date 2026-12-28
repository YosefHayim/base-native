import copy from '@/copy/sign-in-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { SignInScreenPage } from '@/pages/sign-in-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Sign in screen',
    '/components/sign-in-screen',
    copy.description,
  )
}

export default function SignInScreenRoute() {
  return <SignInScreenPage />
}
