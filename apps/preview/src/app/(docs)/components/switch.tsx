import { writeControlMetadata } from '@/docs/page-metadata'
import en from '@/en.json'
import { SwitchPage } from '@/pages/switch-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Switch',
    '/components/switch',
    en.switchDescription,
  )
}

export default function SwitchRoute() {
  return <SwitchPage />
}
