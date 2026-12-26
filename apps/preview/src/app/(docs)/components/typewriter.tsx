import { writeControlMetadata } from '@/docs/page-metadata'
import { TypewriterPage } from '@/pages/typewriter-page'

export function generateMetadata() {
  return writeControlMetadata('Typewriter')
}

export default function TypewriterRoute() {
  return <TypewriterPage />
}
