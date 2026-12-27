import { writeControlMetadata } from '@/docs/page-metadata'
import { DialPage } from '@/pages/dial-page'

export function generateMetadata() {
  return writeControlMetadata('Dial', '/components/dial')
}

export default function DialRoute() {
  return <DialPage />
}
