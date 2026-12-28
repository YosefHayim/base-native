import copy from '@/copy/avatar.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { AvatarPage } from '@/pages/avatar-page'

export function generateMetadata() {
  return writeControlMetadata('Avatar', '/components/avatar', copy.description)
}

export default function AvatarRoute() {
  return <AvatarPage />
}
