import { writeControlMetadata } from '@/docs/page-metadata'
import { PopoverPage } from '@/pages/popover-page'

export function generateMetadata() {
  return writeControlMetadata('Popover')
}

export default function PopoverRoute() {
  return <PopoverPage />
}
