import { MatchScore } from 'touchmade/match-score'
import { createPlayground } from '@/docs/playground-section/playground'
import { liveMatch } from './example'
import copy from './words.json'

const stageWidth = { width: 320 }

export const matchScorePlayground = createPlayground({
  control: MatchScore,
  apiRows: copy.api,
  importsByPath: { 'touchmade/match-score': { MatchScore } },
  start: (
    <MatchScore
      layout="card"
      match={liveMatch}
      style={stageWidth}
      title={copy.showcaseTitle}
    />
  ),
  leavesOut: ['locale'],
  dataTypes: { match: 'Match' },
})
