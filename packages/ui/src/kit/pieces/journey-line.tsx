import { JourneyLine } from 'touchmade/journey-line'

// Minutes after midnight, so 9:00 is 540.
const stops = [
  { id: 'packed', title: 'Packed', planned: 540 },
  { id: 'road', title: 'On its way', planned: 660 },
  { id: 'courier', title: 'With the courier', planned: 840 },
  { id: 'door', title: 'At your door', planned: 960 },
]
const NOW = 780

export function JourneyLinePiece() {
  return <JourneyLine label="Your parcel" now={NOW} stops={stops} />
}
