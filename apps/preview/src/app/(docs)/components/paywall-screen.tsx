import { writeControlMetadata } from '@/docs/page-metadata'
import { PaywallScreenPage } from '@/pages/paywall-screen-page'

export function generateMetadata() {
  return writeControlMetadata('Paywall screen', '/components/paywall-screen')
}

export default function PaywallScreenRoute() {
  return <PaywallScreenPage />
}
