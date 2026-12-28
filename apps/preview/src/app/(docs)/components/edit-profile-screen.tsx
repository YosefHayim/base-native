import copy from '@/copy/edit-profile-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { EditProfileScreenPage } from '@/pages/edit-profile-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Edit profile screen',
    '/components/edit-profile-screen',
    copy.description,
  )
}

export default function EditProfileScreenRoute() {
  return <EditProfileScreenPage />
}
