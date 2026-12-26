import { writeControlMetadata } from '@/docs/page-metadata'
import { MarketingTestimonialSectionsPage } from '@/pages/marketing-testimonial-sections-page'

export function generateMetadata() {
  return writeControlMetadata('Testimonials')
}

export default function MarketingTestimonialSectionsRoute() {
  return <MarketingTestimonialSectionsPage />
}
