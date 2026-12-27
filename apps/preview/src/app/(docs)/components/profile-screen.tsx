import { writeControlMetadata } from '@/docs/page-metadata'
import { ProfileScreenPage } from '@/pages/profile-screen-page'

export function generateMetadata() {
  return writeControlMetadata('Profile screen', '/components/profile-screen')
}

export default function ProfileScreenRoute() {
  return <ProfileScreenPage />
}
