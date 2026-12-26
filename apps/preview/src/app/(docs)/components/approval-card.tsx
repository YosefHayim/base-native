import { writeControlMetadata } from '@/docs/page-metadata'
import { ApprovalCardPage } from '@/pages/approval-card-page'

export function generateMetadata() {
  return writeControlMetadata('Approval card')
}

export default function ApprovalCardRoute() {
  return <ApprovalCardPage />
}
