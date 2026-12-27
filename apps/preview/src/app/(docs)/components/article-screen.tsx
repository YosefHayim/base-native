import { writeControlMetadata } from '@/docs/page-metadata'
import { ArticleScreenPage } from '@/pages/article-screen-page'

export function generateMetadata() {
  return writeControlMetadata('Article screen')
}

export default function ArticleScreenRoute() {
  return <ArticleScreenPage />
}
