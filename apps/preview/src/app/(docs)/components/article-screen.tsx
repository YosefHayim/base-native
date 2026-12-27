import { writeControlMetadata } from '@/docs/page-metadata'
import { ArticleScreenPage } from '@/pages/article-screen-page'

export function generateMetadata() {
  return writeControlMetadata('Article screen', '/components/article-screen')
}

export default function ArticleScreenRoute() {
  return <ArticleScreenPage />
}
