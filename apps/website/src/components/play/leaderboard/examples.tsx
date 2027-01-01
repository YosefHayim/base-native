import { Leaderboard } from 'touchmade/leaderboard'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import copy from './words.json'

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
