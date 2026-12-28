import words from '@/copy/pricing.json'
import { writePageMetadata } from '@/docs/page-metadata'
import { PageTitle } from '@/docs/page-title'
import { writeFacts } from '@/legal/facts'
import { PricingScreen } from '@/pages/pricing-screen'

export function generateMetadata() {
  return writePageMetadata({
    title: words.title,
    description: writeFacts(words.description),
    path: '/pricing',
  })
}

export default function PricingRoute() {
  return (
    <>
      <PageTitle title={words.title} />
      <PricingScreen />
    </>
  )
}
