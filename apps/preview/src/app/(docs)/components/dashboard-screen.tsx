import copy from '@/copy/dashboard-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { DashboardScreenPage } from '@/pages/dashboard-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Dashboard screen',
    '/components/dashboard-screen',
    copy.description,
  )
}

export default function DashboardScreenRoute() {
  return <DashboardScreenPage />
}
