import copy from '@/copy/alert.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { AlertPage } from '@/pages/alert-page'

export function generateMetadata() {
  return writeControlMetadata('Alert', '/components/alert', copy.description)
}

export default function AlertRoute() {
  return <AlertPage />
}
