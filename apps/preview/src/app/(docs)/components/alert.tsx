import { writeControlMetadata } from '@/docs/page-metadata'
import { AlertPage } from '@/pages/alert-page'

export function generateMetadata() {
  return writeControlMetadata('Alert', '/components/alert')
}

export default function AlertRoute() {
  return <AlertPage />
}
