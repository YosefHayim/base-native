import { writeControlMetadata } from '@/docs/page-metadata'
import { MentionInputPage } from '@/pages/mention-input-page'

export function generateMetadata() {
  return writeControlMetadata('Mention input', '/components/mention-input')
}

export default function MentionInputRoute() {
  return <MentionInputPage />
}
