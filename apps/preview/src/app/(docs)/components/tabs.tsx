import { writeControlMetadata } from '@/docs/page-metadata'
import { TabsPage } from '@/pages/tabs-page'

export function generateMetadata() {
  return writeControlMetadata('Tabs')
}

export default function TabsRoute() {
  return <TabsPage />
}
