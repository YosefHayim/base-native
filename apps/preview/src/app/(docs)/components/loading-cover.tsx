import { writeControlMetadata } from '@/docs/page-metadata'
import { LoadingCoverPage } from '@/pages/loading-cover-page'

export function generateMetadata() {
  return writeControlMetadata('Loading cover', '/components/loading-cover')
}

export default function LoadingCoverRoute() {
  return <LoadingCoverPage />
}
