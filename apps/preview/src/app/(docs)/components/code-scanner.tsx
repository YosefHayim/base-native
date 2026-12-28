import copy from '@/copy/code-scanner.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { CodeScannerPage } from '@/pages/code-scanner-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Code scanner',
    '/components/code-scanner',
    copy.description,
  )
}

export default function CodeScannerRoute() {
  return <CodeScannerPage />
}
