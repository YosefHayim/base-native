import { writeControlMetadata } from '@/docs/page-metadata'
import { ToastPage } from '@/pages/toast-page'

export function generateMetadata() {
  return writeControlMetadata('Toast')
}

export default function ToastRoute() {
  return <ToastPage />
}
