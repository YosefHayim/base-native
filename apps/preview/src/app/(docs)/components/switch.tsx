import { writeControlMetadata } from '@/docs/page-metadata'
import { SwitchPage } from '@/pages/switch-page'

export function generateMetadata() {
  return writeControlMetadata('Switch')
}

export default function SwitchRoute() {
  return <SwitchPage />
}
