import copy from '@/copy/app-bar.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { AppBarPage } from '@/pages/app-bar-page'

export function generateMetadata() {
  return writeControlMetadata(
    'App bar',
    '/components/app-bar',
    copy.description,
  )
}

export default function AppBarRoute() {
  return <AppBarPage />
}
