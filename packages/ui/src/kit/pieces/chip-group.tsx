import { ChipGroup } from 'touchmade/chip-group'

const topics = [
  { value: 'new', label: 'New' },
  { value: 'near', label: 'Near me' },
  { value: 'music', label: 'Music' },
  { value: 'food', label: 'Food' },
  { value: 'outside', label: 'Outside' },
]

export function ChipGroupPiece() {
  return (
    <ChipGroup
      chips={topics}
      defaultValue={['near', 'food']}
      label="What do you like?"
      type="multiple"
    />
  )
}
