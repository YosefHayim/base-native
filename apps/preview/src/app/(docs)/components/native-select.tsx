import copy from '@/copy/native-select.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { NativeSelectPage } from '@/pages/native-select-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Native select',
    '/components/native-select',
    copy.description,
  )
}

export default function NativeSelectRoute() {
  return <NativeSelectPage />
}
