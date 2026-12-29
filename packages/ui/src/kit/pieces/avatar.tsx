import { Avatar, AvatarGroup } from 'touchmade/avatar'

import { LabelledRow } from '../labelled-row'

const people = ['Noa', 'Ben', 'Maya', 'Omar']

export function AvatarPiece() {
  return (
    <LabelledRow label="Your team">
      <AvatarGroup>
        {people.map(function showPerson(name) {
          return <Avatar key={name} name={name} size="lg" />
        })}
      </AvatarGroup>
    </LabelledRow>
  )
}
