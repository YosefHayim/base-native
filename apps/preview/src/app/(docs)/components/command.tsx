import copy from '@/copy/command.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { CommandPage } from '@/pages/command-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Command',
    '/components/command',
    copy.description,
  )
}

export default function CommandRoute() {
  return <CommandPage />
}
