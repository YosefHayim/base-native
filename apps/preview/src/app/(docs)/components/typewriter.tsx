import copy from '@/copy/typewriter.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { TypewriterPage } from '@/pages/typewriter-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Typewriter',
    '/components/typewriter',
    copy.description,
  )
}

export default function TypewriterRoute() {
  return <TypewriterPage />
}
