import copy from '@/copy/markdown.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { MarkdownPage } from '@/pages/markdown-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Markdown',
    '/components/markdown',
    copy.description,
  )
}

export default function MarkdownRoute() {
  return <MarkdownPage />
}
