import { writeControlMetadata } from '@/docs/page-metadata'
import { MarkdownPage } from '@/pages/markdown-page'

export function generateMetadata() {
  return writeControlMetadata('Markdown', '/components/markdown')
}

export default function MarkdownRoute() {
  return <MarkdownPage />
}
