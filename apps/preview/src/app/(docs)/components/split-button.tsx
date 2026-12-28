import copy from '@/copy/split-button.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { SplitButtonPage } from '@/pages/split-button-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Split button',
    '/components/split-button',
    copy.description,
  )
}

export default function SplitButtonRoute() {
  return <SplitButtonPage />
}
