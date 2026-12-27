import { writeControlMetadata } from '@/docs/page-metadata'
import { MarkdownPage } from '@/pages/markdown-page'

export function generateMetadata() {
  return writeControlMetadata('Markdown')
}

export default function MarkdownRoute() {
  return <MarkdownPage />
}
