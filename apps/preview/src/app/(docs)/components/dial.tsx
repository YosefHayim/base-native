import copy from '@/copy/dial.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { DialPage } from '@/pages/dial-page'

export function generateMetadata() {
  return writeControlMetadata('Dial', '/components/dial', copy.description)
}

export default function DialRoute() {
  return <DialPage />
}
