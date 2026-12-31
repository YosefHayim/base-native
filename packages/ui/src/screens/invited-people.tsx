import { type StyleProp, View, type ViewStyle } from 'react-native'

import { Avatar } from '../people/avatar/avatar'
import type { InviteGuest } from './invite-screen/table'
import { type InviteWords, useInviteWords } from './invite-screen/words'
import { ScreenRow, ScreenRowGroup } from './screen-row'

export interface InvitedFriend extends InviteGuest {
  id: string
  hasJoined: boolean
  // When it happened, such as Joined yesterday.
  line?: string
}

interface InvitedPeopleProps {
  friends: readonly InvitedFriend[]
  words?: Partial<InviteWords> | undefined
  style?: StyleProp<ViewStyle>
}

// Who was invited, and whether they came.
export function InvitedPeople({
  friends,
  words: passedWords,
  style,
}: InvitedPeopleProps) {
  const words = useInviteWords(passedWords)

  if (friends.length == 0) {
    return null
  }

  return (
    <ScreenRowGroup title={words.friends} style={style}>
      {friends.map(function showFriend(friend) {
        let friendLine = words.waiting

        if (friend.hasJoined) {
          friendLine = words.joined
        }

        return (
          <ScreenRow
            key={friend.id}
            line={friend.line ?? friendLine}
            sign={
              friend.picture ?? (
                <View aria-hidden={true}>
                  <Avatar name={friend.name} person={friend.person} size="md" />
                </View>
              )
            }
            title={friend.name}
          />
        )
      })}
    </ScreenRowGroup>
  )
}
