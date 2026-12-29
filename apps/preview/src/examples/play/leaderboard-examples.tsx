import { Leaderboard } from 'touchmade/leaderboard'

import copy from '@/copy/leaderboard.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function LeaderboardExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.layoutNote} title={copy.layoutTitle}>
        <ExampleCase api={copy.podiumApi} name={copy.podiumName} span="half">
          <Leaderboard label={copy.podiumLabel} players={copy.podiumPlayers} />
        </ExampleCase>

        <ExampleCase api={copy.listApi} name={copy.listName} span="half">
          <Leaderboard
            label={copy.listLabel}
            layout="list"
            ownId="mei"
            players={copy.listPlayers}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
