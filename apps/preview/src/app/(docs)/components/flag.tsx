import { writeControlMetadata } from '@/docs/page-metadata'
import { FlagPage } from '@/pages/flag-page'

export function generateMetadata() {
  return writeControlMetadata('Flag', '/components/flag')
}

export default function FlagRoute() {
  return <FlagPage />
}
