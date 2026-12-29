import { Poll } from 'touchmade/poll'

const days = [
  { id: 'thursday', label: 'Thursday', votes: 5 },
  { id: 'friday', label: 'Friday', votes: 3 },
  { id: 'sunday', label: 'Sunday', votes: 2 },
]

export function PollPiece() {
  return <Poll label="Which day is best?" options={days} />
}
