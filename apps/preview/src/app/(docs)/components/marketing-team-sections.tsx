import { writeControlMetadata } from '@/docs/page-metadata'
import { MarketingTeamSectionsPage } from '@/pages/marketing-team-sections-page'

export function generateMetadata() {
  return writeControlMetadata('Team sections')
}

export default function MarketingTeamSectionsRoute() {
  return <MarketingTeamSectionsPage />
}
