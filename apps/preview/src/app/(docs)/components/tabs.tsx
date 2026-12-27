import { writeControlMetadata } from '@/docs/page-metadata'
import { TabsPage } from '@/pages/tabs-page'

export function generateMetadata() {
  return writeControlMetadata('Tabs', '/components/tabs')
}

export default function TabsRoute() {
  return <TabsPage />
}
