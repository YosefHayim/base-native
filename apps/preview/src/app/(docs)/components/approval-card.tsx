import copy from '@/copy/approval-card.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ApprovalCardPage } from '@/pages/approval-card-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Approval card',
    '/components/approval-card',
    copy.description,
  )
}

export default function ApprovalCardRoute() {
  return <ApprovalCardPage />
}
