import { writeControlMetadata } from '@/docs/page-metadata'
import { SeparatorPage } from '@/pages/separator-page'

export function generateMetadata() {
  return writeControlMetadata('Separator')
}

export default function SeparatorRoute() {
  return <SeparatorPage />
}
