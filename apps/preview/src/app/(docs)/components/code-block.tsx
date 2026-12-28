import copy from '@/copy/code-block.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { CodeBlockPage } from '@/pages/code-block-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Code block',
    '/components/code-block',
    copy.description,
  )
}

export default function CodeBlockRoute() {
  return <CodeBlockPage />
}
