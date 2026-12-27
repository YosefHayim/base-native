import { writeControlMetadata } from '@/docs/page-metadata'
import { LoadingCoverPage } from '@/pages/loading-cover-page'

export function generateMetadata() {
  return writeControlMetadata('Loading cover')
}

export default function LoadingCoverRoute() {
  return <LoadingCoverPage />
}
