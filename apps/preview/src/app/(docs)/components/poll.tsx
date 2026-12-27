import { writeControlMetadata } from '@/docs/page-metadata'
import { PollPage } from '@/pages/poll-page'

export function generateMetadata() {
  return writeControlMetadata('Poll')
}

export default function PollRoute() {
  return <PollPage />
}
