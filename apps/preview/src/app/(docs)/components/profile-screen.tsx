import copy from '@/copy/profile-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ProfileScreenPage } from '@/pages/profile-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Profile screen',
    '/components/profile-screen',
    copy.description,
  )
}

export default function ProfileScreenRoute() {
  return <ProfileScreenPage />
}
