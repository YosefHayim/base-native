import copy from '@/copy/profile-header.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ProfileHeaderPage } from '@/pages/profile-header-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Profile header',
    '/components/profile-header',
    copy.description,
  )
}

export default function ProfileHeaderRoute() {
  return <ProfileHeaderPage />
}
