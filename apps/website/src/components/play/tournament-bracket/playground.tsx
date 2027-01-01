import { TournamentBracket } from 'touchmade/tournament-bracket'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import { finishedCup, thirdPlace } from './example'
import copy from './words.json'

const stageWidth = { width: 340 }

export const tournamentBracketPlayground = createPlayground({
  control: TournamentBracket,
  apiRows: copy.api,
  importsByPath: { 'touchmade/tournament-bracket': { TournamentBracket } },
  start: (
    <TournamentBracket
      followedTeamId="harbor"
      label={copy.showcaseTitle}
      round={0}
      rounds={finishedCup}
      style={stageWidth}
      thirdPlaceMatch={thirdPlace}
      onRoundChange={changesSetting('round')}
    />
  ),
  leavesOut: ['defaultRound', 'locale'],
  kinds: {
    round: { type: 'number', least: 0, most: 2, step: 1 },
  },
  dataTypes: { rounds: 'BracketRound[]', thirdPlaceMatch: 'Match' },
})
