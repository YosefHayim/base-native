import copy from '@/copy/leaderboard.json'
import { ComponentPage } from '@/docs/component-page'
import { LeaderboardPreview } from '@/pages/leaderboard-preview'
import { LeaderboardShowcase } from '@/pages/leaderboard-showcase'

export function LeaderboardPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/leaderboard"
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
