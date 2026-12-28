import copy from '@/copy/copy-button.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { CopyButtonPage } from '@/pages/copy-button-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Copy button',
    '/components/copy-button',
    copy.description,
  )
}

export default function CopyButtonRoute() {
  return <CopyButtonPage />
}
