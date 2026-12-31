// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/leaderboard.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { leaderboardPlayground } from '@/docs/playgrounds/play/leaderboard'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { LeaderboardExamples } from '@/examples/play/leaderboard-examples'
import { LeaderboardShowcase } from '@/examples/play/leaderboard-showcase'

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
