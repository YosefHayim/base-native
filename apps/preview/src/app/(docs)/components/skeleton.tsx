import { writeControlMetadata } from '@/docs/page-metadata'
import { SkeletonPage } from '@/pages/skeleton-page'

export function generateMetadata() {
  return writeControlMetadata('Skeleton')
}

export default function SkeletonRoute() {
  return <SkeletonPage />
}
