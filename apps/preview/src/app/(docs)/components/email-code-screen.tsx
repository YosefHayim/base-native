import copy from '@/copy/email-code-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { EmailCodeScreenPage } from '@/pages/email-code-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Email code screen',
    '/components/email-code-screen',
    copy.description,
  )
}

export default function EmailCodeScreenRoute() {
  return <EmailCodeScreenPage />
}
