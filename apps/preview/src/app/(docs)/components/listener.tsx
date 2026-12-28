import copy from '@/copy/listener.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ListenerPage } from '@/pages/listener-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Listener',
    '/components/listener',
    copy.description,
  )
}

export default function ListenerRoute() {
  return <ListenerPage />
}
