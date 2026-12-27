import { Leaderboard } from 'base-native/leaderboard'

import copy from '@/copy/leaderboard.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function LeaderboardPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.layoutNote} title={copy.layoutTitle}>
        <SampleCase api={copy.podiumApi} name={copy.podiumName} span="half">
          <Leaderboard label={copy.podiumLabel} players={copy.podiumPlayers} />
        </SampleCase>

        <SampleCase api={copy.listApi} name={copy.listName} span="half">
          <Leaderboard
            label={copy.listLabel}
            layout="list"
            ownId="mei"
            players={copy.listPlayers}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
