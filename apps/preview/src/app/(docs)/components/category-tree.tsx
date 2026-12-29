import copy from '@/copy/category-tree.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { CategoryTreePage } from '@/pages/category-tree-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Category tree',
    '/components/category-tree',
    copy.description,
  )
}

export default function CategoryTreeRoute() {
  return <CategoryTreePage />
}
