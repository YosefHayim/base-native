import copy from '@/copy/poll.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { PollPage } from '@/pages/poll-page'

export function generateMetadata() {
  return writeControlMetadata('Poll', '/components/poll', copy.description)
}

export default function PollRoute() {
  return <PollPage />
}
