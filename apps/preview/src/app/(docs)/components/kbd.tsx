import copy from '@/copy/kbd.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { KbdPage } from '@/pages/kbd-page'

export function generateMetadata() {
  return writeControlMetadata('Kbd', '/components/kbd', copy.description)
}

export default function KbdRoute() {
  return <KbdPage />
}
