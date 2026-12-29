import { MatchScore } from 'touchmade/match-score'

import copy from '@/copy/match-score.json'
import { createPlayground } from '@/docs/playground-section/playground'
import { liveMatch } from '@/examples/play/match-score-example'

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
