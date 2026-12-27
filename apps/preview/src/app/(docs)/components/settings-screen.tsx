import { writeControlMetadata } from '@/docs/page-metadata'
import { SettingsScreenPage } from '@/pages/settings-screen-page'

export function generateMetadata() {
  return writeControlMetadata('Settings screen', '/components/settings-screen')
}

export default function SettingsScreenRoute() {
  return <SettingsScreenPage />
}
