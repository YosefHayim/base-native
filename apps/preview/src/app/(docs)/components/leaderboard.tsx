import { writeControlMetadata } from '@/docs/page-metadata'
import { LeaderboardPage } from '@/pages/leaderboard-page'

export function generateMetadata() {
  return writeControlMetadata('Leaderboard', '/components/leaderboard')
}

export default function LeaderboardRoute() {
  return <LeaderboardPage />
}
