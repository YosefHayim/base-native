import { Avatar, AvatarGroup } from 'base-native/avatar'

import copy from '@/copy/avatar.json'

export function AvatarSample() {
  return (
    <AvatarGroup>
      {copy.samplePeople.slice(0, 4).map(function showPerson(name) {
        return <Avatar entrance="none" key={name} name={name} size="lg" />
      })}
    </AvatarGroup>
  )
}
