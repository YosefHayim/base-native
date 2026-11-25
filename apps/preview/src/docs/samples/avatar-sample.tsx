import { Avatar, AvatarFallback } from 'base-native/avatar'

import copy from '@/copy/avatar.json'

export function AvatarSample() {
  return (
    <Avatar entrance="none">
      <AvatarFallback>{copy.fallbackLetters}</AvatarFallback>
    </Avatar>
  )
}
