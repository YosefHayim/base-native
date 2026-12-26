import { writeControlMetadata } from '@/docs/page-metadata'
import { CopyButtonPage } from '@/pages/copy-button-page'

export function generateMetadata() {
  return writeControlMetadata('Copy button')
}

export default function CopyButtonRoute() {
  return <CopyButtonPage />
}
