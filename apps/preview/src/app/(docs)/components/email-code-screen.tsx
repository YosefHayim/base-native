import { writeControlMetadata } from '@/docs/page-metadata'
import { EmailCodeScreenPage } from '@/pages/email-code-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Email code screen',
    '/components/email-code-screen',
  )
}

export default function EmailCodeScreenRoute() {
  return <EmailCodeScreenPage />
}
