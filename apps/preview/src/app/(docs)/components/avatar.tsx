import { writeControlMetadata } from '@/docs/page-metadata'
import { AvatarPage } from '@/pages/avatar-page'

export function generateMetadata() {
  return writeControlMetadata('Avatar')
}

export default function AvatarRoute() {
  return <AvatarPage />
}
