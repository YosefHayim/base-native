import { writeControlMetadata } from '@/docs/page-metadata'
import { CodeScannerPage } from '@/pages/code-scanner-page'

export function generateMetadata() {
  return writeControlMetadata('Code scanner', '/components/code-scanner')
}

export default function CodeScannerRoute() {
  return <CodeScannerPage />
}
