import {
  type BracketRound,
  TournamentBracket,
} from 'touchmade/tournament-bracket'

import copy from '@/copy/tournament-bracket.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import {
  finishedCup,
  sixTeamCup,
  sixteenTeamCup,
  thirdPlace,
} from './tournament-bracket-example'

const nothingDrawn: readonly BracketRound[] = []

export function TournamentBracketExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.teamsNote} title={copy.teamsTitle}>
        <ExampleCase api={copy.sixApi} name={copy.sixName} span="half">
          <TournamentBracket
            entrance="none"
            label={copy.sixName}
            rounds={sixTeamCup}
          />
        </ExampleCase>

        <ExampleCase api={copy.manyApi} name={copy.manyName} span="half">
          <TournamentBracket
            entrance="none"
            label={copy.manyName}
            rounds={sixteenTeamCup}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.endNote} title={copy.endTitle}>
        <ExampleCase
          api={copy.finishedApi}
          name={copy.finishedName}
          span="half"
        >
          <TournamentBracket
            entrance="none"
            label={copy.finishedName}
            rounds={finishedCup}
            thirdPlaceMatch={thirdPlace}
          />
        </ExampleCase>

        <ExampleCase
          api={copy.followedApi}
          name={copy.followedName}
          span="half"
        >
          <TournamentBracket
            defaultRound={0}
            entrance="none"
            followedTeamId="harbor"
            label={copy.followedName}
            rounds={finishedCup}
          />
        </ExampleCase>

        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <TournamentBracket
            entrance="none"
            label={copy.emptyName}
            rounds={nothingDrawn}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
