import { Leaderboard } from 'base-native/leaderboard'

import copy from '@/copy/leaderboard.json'

import { createPlayground } from '../playground-section/playground'

const stageWidth = { width: 280 }

export const leaderboardPlayground = createPlayground({
  control: Leaderboard,
  apiRows: copy.api,
  importsByPath: { 'base-native/leaderboard': { Leaderboard } },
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
