// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { MatchScoreExamples } from '@/components/play/match-score/examples'
import { matchScorePlayground } from '@/components/play/match-score/playground'
import { MatchScoreShowcase } from '@/components/play/match-score/showcase'
import copy from '@/components/play/match-score/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/match-score',
    copy.description,
  )
}

export default function MatchScorePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={matchScorePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MatchScoreShowcase />}
      title={copy.title}
    >
      <MatchScoreExamples />
    </ComponentPage>
  )
}
