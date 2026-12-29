import { Leaderboard } from 'touchmade/leaderboard'

const players = [
  { id: 'maya', name: 'Maya', points: 9200 },
  { id: 'ben', name: 'Ben', points: 8750 },
  { id: 'noa', name: 'Noa', points: 7900 },
  { id: 'omar', name: 'Omar', points: 6400 },
]

export function LeaderboardPiece() {
  return (
    <Leaderboard
      label="This week"
      layout="list"
      ownId="noa"
      players={players}
    />
  )
}
