import { writeControlMetadata } from '@/docs/page-metadata'
import { MarketingNewsletterCtaPage } from '@/pages/marketing-newsletter-ctas-page'

export function generateMetadata() {
  return writeControlMetadata('Newsletter CTAs')
}

export default function MarketingNewsletterCtaRoute() {
  return <MarketingNewsletterCtaPage />
}
