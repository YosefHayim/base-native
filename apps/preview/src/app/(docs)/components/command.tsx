import { writeControlMetadata } from '@/docs/page-metadata'
import { CommandPage } from '@/pages/command-page'

export function generateMetadata() {
  return writeControlMetadata('Command')
}

export default function CommandRoute() {
  return <CommandPage />
}
