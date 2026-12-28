import words from '@/copy/pricing.json'
import { writePageMetadata } from '@/docs/page-metadata'
import { PageTitle } from '@/docs/page-title'
import { PricingScreen } from '@/pages/pricing-screen'
import { screenCount } from '@/pricing/booking-app/screens'

export function generateMetadata() {
  return writePageMetadata({
    title: words.title,
    description: words.description.replace('{count}', String(screenCount)),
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
