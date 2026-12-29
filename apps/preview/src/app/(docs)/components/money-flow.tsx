import copy from '@/copy/money-flow.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { MoneyFlowPage } from '@/pages/money-flow-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Money flow',
    '/components/money-flow',
    copy.description,
  )
}

export default function MoneyFlowRoute() {
  return <MoneyFlowPage />
}
