// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { LeaderboardExamples } from '@/components/play/leaderboard/examples'
import { leaderboardPlayground } from '@/components/play/leaderboard/playground'
import { LeaderboardShowcase } from '@/components/play/leaderboard/showcase'
import copy from '@/components/play/leaderboard/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
      <LeaderboardExamples />
    </ComponentPage>
  )
}
