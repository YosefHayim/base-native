import copy from '@/copy/popover.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { PopoverPage } from '@/pages/popover-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Popover',
    '/components/popover',
    copy.description,
  )
}

export default function PopoverRoute() {
  return <PopoverPage />
}
