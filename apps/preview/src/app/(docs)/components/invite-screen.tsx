import { writeControlMetadata } from '@/docs/page-metadata'
import { InviteScreenPage } from '@/pages/invite-screen-page'

export function generateMetadata() {
  return writeControlMetadata('Invite screen', '/components/invite-screen')
}

export default function InviteScreenRoute() {
  return <InviteScreenPage />
}
