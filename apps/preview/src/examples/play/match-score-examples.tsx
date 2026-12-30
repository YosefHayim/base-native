import { type Match, MatchScore } from 'touchmade/match-score'

import copy from '@/copy/match-score.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import {
  liveMatch,
  openMatch,
  penaltiesMatch,
  postponedMatch,
  quartersMatch,
  scheduledMatch,
  setsMatch,
} from './match-score-example'

interface ScoreCaseProps {
  name: string
  api: string
  match: Match
  connected?: boolean
}

const listedMatches = [quartersMatch, setsMatch, scheduledMatch]

export function MatchScoreExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.endsNote} title={copy.endsTitle}>
        <ScoreCase
          api={copy.penaltiesApi}
          match={penaltiesMatch}
          name={copy.penaltiesName}
        />
        <ScoreCase api={copy.setsApi} match={setsMatch} name={copy.setsName} />
        <ScoreCase
          api={copy.quartersApi}
          match={quartersMatch}
          name={copy.quartersName}
        />
      </ExampleGroup>

      <ExampleGroup note={copy.beforeNote} title={copy.beforeTitle}>
        <ScoreCase
          api={copy.scheduledApi}
          match={scheduledMatch}
          name={copy.scheduledName}
        />
        <ScoreCase
          api={copy.postponedApi}
          match={postponedMatch}
          name={copy.postponedName}
        />
        <ScoreCase
          api={copy.unknownApi}
          match={openMatch}
          name={copy.unknownName}
        />
        <ScoreCase
          api={copy.lostApi}
          connected={false}
          match={liveMatch}
          name={copy.lostName}
        />
      </ExampleGroup>

      <ExampleGroup note={copy.rowNote} title={copy.rowTitle}>
        {listedMatches.map(function drawRow(match) {
          return (
            <ExampleCase
              api={copy.rowApi}
              key={match.id}
              name={copy.rowName}
              span="half"
            >
              <MatchScore
                announcesScore={false}
                entrance="none"
                layout="row"
                match={match}
              />
            </ExampleCase>
          )
        })}
      </ExampleGroup>
    </ExampleBoard>
  )
}

function ScoreCase({ name, api, match, connected = true }: ScoreCaseProps) {
  return (
    <ExampleCase api={api} name={name} span="half">
      <MatchScore connected={connected} entrance="none" match={match} />
    </ExampleCase>
  )
}
