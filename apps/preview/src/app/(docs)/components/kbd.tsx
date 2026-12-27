import { writeControlMetadata } from '@/docs/page-metadata'
import { KbdPage } from '@/pages/kbd-page'

export function generateMetadata() {
  return writeControlMetadata('Kbd', '/components/kbd')
}

export default function KbdRoute() {
  return <KbdPage />
}
