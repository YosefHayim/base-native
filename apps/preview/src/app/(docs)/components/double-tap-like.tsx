import { writeControlMetadata } from '@/docs/page-metadata'
import { DoubleTapLikePage } from '@/pages/double-tap-like-page'

export function generateMetadata() {
  return writeControlMetadata('Double tap like', '/components/double-tap-like')
}

export default function DoubleTapLikeRoute() {
  return <DoubleTapLikePage />
}
