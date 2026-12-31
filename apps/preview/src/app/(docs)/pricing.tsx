import words from '@/copy/pricing.json'
import { writePageMetadata } from '@/docs/shell/page-metadata'
import { PageTitle } from '@/docs/shell/page-title'
import { PricingScreen } from '@/pages/site/pricing-screen'
import { writeOffer } from '@/pricing/offer-words'

export function generateMetadata() {
  return writePageMetadata({
    title: words.title,
    description: writeOffer(words.description),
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
