import { writeControlMetadata } from '@/docs/page-metadata'
import { SplitButtonPage } from '@/pages/split-button-page'

export function generateMetadata() {
  return writeControlMetadata('Split button', '/components/split-button')
}

export default function SplitButtonRoute() {
  return <SplitButtonPage />
}
