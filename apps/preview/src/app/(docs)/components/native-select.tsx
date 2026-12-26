import { writeControlMetadata } from '@/docs/page-metadata'
import { NativeSelectPage } from '@/pages/native-select-page'

export function generateMetadata() {
  return writeControlMetadata('Native select')
}

export default function NativeSelectRoute() {
  return <NativeSelectPage />
}
