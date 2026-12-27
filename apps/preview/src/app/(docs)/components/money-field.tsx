import { writeControlMetadata } from '@/docs/page-metadata'
import { MoneyFieldPage } from '@/pages/money-field-page'

export function generateMetadata() {
  return writeControlMetadata('Money field', '/components/money-field')
}

export default function MoneyFieldRoute() {
  return <MoneyFieldPage />
}
