import { writeControlMetadata } from '@/docs/page-metadata'
import { TabBarPage } from '@/pages/tab-bar-page'

export function generateMetadata() {
  return writeControlMetadata('Tab bar', '/components/tab-bar')
}

export default function TabBarRoute() {
  return <TabBarPage />
}
