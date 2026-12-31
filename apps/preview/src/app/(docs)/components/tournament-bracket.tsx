// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/tournament-bracket.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { tournamentBracketPlayground } from '@/docs/playgrounds/play/tournament-bracket'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TournamentBracketExamples } from '@/examples/play/tournament-bracket-examples'
import { TournamentBracketShowcase } from '@/examples/play/tournament-bracket-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/tournament-bracket',
    copy.description,
  )
}

export default function TournamentBracketPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={tournamentBracketPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TournamentBracketShowcase />}
      title={copy.title}
    >
      <TournamentBracketExamples />
    </ComponentPage>
  )
}
