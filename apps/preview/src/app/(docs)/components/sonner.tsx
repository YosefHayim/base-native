import { writeControlMetadata } from '@/docs/page-metadata'
import { SonnerPage } from '@/pages/sonner-page'

export function generateMetadata() {
  return writeControlMetadata('Sonner')
}

export default function SonnerRoute() {
  return <SonnerPage />
}
