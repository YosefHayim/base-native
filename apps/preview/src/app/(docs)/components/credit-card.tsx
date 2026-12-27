import { writeControlMetadata } from '@/docs/page-metadata'
import { CreditCardPage } from '@/pages/credit-card-page'

export function generateMetadata() {
  return writeControlMetadata('Credit card', '/components/credit-card')
}

export default function CreditCardRoute() {
  return <CreditCardPage />
}
