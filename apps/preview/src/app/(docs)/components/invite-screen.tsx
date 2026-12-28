import copy from '@/copy/invite-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { InviteScreenPage } from '@/pages/invite-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Invite screen',
    '/components/invite-screen',
    copy.description,
  )
}

export default function InviteScreenRoute() {
  return <InviteScreenPage />
}
