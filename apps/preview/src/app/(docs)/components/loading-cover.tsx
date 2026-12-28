import copy from '@/copy/loading-cover.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { LoadingCoverPage } from '@/pages/loading-cover-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Loading cover',
    '/components/loading-cover',
    copy.description,
  )
}

export default function LoadingCoverRoute() {
  return <LoadingCoverPage />
}
