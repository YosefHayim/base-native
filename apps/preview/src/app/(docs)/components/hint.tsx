import { writeControlMetadata } from '@/docs/page-metadata'
import { HintPage } from '@/pages/hint-page'

export function generateMetadata() {
  return writeControlMetadata('Hint')
}

export default function HintRoute() {
  return <HintPage />
}
