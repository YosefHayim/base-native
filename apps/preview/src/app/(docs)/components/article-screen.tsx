import copy from '@/copy/article-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ArticleScreenPage } from '@/pages/article-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Article screen',
    '/components/article-screen',
    copy.description,
  )
}

export default function ArticleScreenRoute() {
  return <ArticleScreenPage />
}
