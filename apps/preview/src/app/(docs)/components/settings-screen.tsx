import copy from '@/copy/settings-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { SettingsScreenPage } from '@/pages/settings-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Settings screen',
    '/components/settings-screen',
    copy.description,
  )
}

export default function SettingsScreenRoute() {
  return <SettingsScreenPage />
}
