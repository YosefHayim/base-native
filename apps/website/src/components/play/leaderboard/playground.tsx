import { Leaderboard } from 'touchmade/leaderboard'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

const stageWidth = { width: 280 }

export const leaderboardPlayground = createPlayground({
  control: Leaderboard,
  apiRows: copy.api,
  importsByPath: { 'touchmade/leaderboard': { Leaderboard } },
  start: (
    <Leaderboard
      label={copy.listLabel}
      layout="list"
      maxHeight={280}
      ownId="paulo"
      players={copy.listPlayers}
      style={stageWidth}
    />
  ),
  kinds: {
    maxHeight: { type: 'number', least: 112, most: 280, step: 28 },
  },
  dataTypes: { players: 'LeaderboardPlayer[]' },
})
