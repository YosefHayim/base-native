// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TournamentBracketExamples } from '@/components/play/tournament-bracket/examples'
import { tournamentBracketPlayground } from '@/components/play/tournament-bracket/playground'
import { TournamentBracketShowcase } from '@/components/play/tournament-bracket/showcase'
import copy from '@/components/play/tournament-bracket/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
