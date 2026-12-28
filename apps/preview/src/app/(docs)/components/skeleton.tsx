import copy from '@/copy/skeleton.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { SkeletonPage } from '@/pages/skeleton-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Skeleton',
    '/components/skeleton',
    copy.description,
  )
}

export default function SkeletonRoute() {
  return <SkeletonPage />
}
