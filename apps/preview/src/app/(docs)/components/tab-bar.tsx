import copy from '@/copy/tab-bar.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { TabBarPage } from '@/pages/tab-bar-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Tab bar',
    '/components/tab-bar',
    copy.description,
  )
}

export default function TabBarRoute() {
  return <TabBarPage />
}
