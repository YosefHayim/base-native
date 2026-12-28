import copy from '@/copy/tabs.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { TabsPage } from '@/pages/tabs-page'

export function generateMetadata() {
  return writeControlMetadata('Tabs', '/components/tabs', copy.description)
}

export default function TabsRoute() {
  return <TabsPage />
}
