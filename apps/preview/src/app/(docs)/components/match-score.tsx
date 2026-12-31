// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/match-score.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { matchScorePlayground } from '@/docs/playgrounds/play/match-score'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MatchScoreExamples } from '@/examples/play/match-score-examples'
import { MatchScoreShowcase } from '@/examples/play/match-score-showcase'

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
