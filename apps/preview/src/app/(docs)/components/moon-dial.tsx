import copy from '@/copy/moon-dial.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { MoonDialPage } from '@/pages/moon-dial-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Moon dial',
    '/components/moon-dial',
    copy.description,
  )
}

export default function MoonDialRoute() {
  return <MoonDialPage />
}
