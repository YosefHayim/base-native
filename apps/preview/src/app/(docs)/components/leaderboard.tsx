import copy from '@/copy/leaderboard.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { leaderboardPlayground } from '@/docs/playgrounds/leaderboard'
import { LeaderboardPreview } from '@/pages/leaderboard-preview'
import { LeaderboardShowcase } from '@/pages/leaderboard-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/leaderboard',
    copy.description,
  )
}

export default function LeaderboardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={leaderboardPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<LeaderboardShowcase />}
      title={copy.title}
    >
      <LeaderboardPreview />
    </ComponentPage>
  )
}
