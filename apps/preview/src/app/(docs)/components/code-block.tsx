import { writeControlMetadata } from '@/docs/page-metadata'
import { CodeBlockPage } from '@/pages/code-block-page'

export function generateMetadata() {
  return writeControlMetadata('Code block')
}

export default function CodeBlockRoute() {
  return <CodeBlockPage />
}
