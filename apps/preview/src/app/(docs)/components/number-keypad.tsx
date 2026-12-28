import copy from '@/copy/number-keypad.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { NumberKeypadPage } from '@/pages/number-keypad-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Number keypad',
    '/components/number-keypad',
    copy.description,
  )
}

export default function NumberKeypadRoute() {
  return <NumberKeypadPage />
}
