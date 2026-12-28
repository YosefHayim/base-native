import copy from '@/copy/welcome-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { WelcomeScreenPage } from '@/pages/welcome-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Welcome screen',
    '/components/welcome-screen',
    copy.description,
  )
}

export default function WelcomeScreenRoute() {
  return <WelcomeScreenPage />
}
