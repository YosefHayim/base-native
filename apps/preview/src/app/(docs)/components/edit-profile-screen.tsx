import { writeControlMetadata } from '@/docs/page-metadata'
import { EditProfileScreenPage } from '@/pages/edit-profile-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Edit profile screen',
    '/components/edit-profile-screen',
  )
}

export default function EditProfileScreenRoute() {
  return <EditProfileScreenPage />
}
