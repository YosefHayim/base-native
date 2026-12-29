import { Avatar, AvatarGroup } from 'touchmade/avatar'

import copy from '@/copy/avatar.json'

export function AvatarCardPicture() {
  return (
    <AvatarGroup>
      {copy.samplePeople.slice(0, 4).map(function showPerson(name) {
        return <Avatar entrance="none" key={name} name={name} size="lg" />
      })}
    </AvatarGroup>
  )
}
