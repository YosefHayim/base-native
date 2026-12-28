import copy from '@/copy/flag.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { FlagPage } from '@/pages/flag-page'

export function generateMetadata() {
  return writeControlMetadata('Flag', '/components/flag', copy.description)
}

export default function FlagRoute() {
  return <FlagPage />
}
