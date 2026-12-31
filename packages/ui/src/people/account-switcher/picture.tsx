import {
  type ImageStyle,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { readInitials } from '../../overlays/share-sheet/rules'
import { Text } from '../../words-and-labels/text/text'
import { Avatar, AvatarImage } from '../avatar/avatar'
import type { SwitcherAccount } from './rules'

export interface AccountPictureLooks {
  workspace: StyleProp<ViewStyle>
  workspacePhoto: StyleProp<ImageStyle>
  workspaceLetters: StyleProp<TextStyle>
}

interface AccountPictureProps {
  account: SwitcherAccount
  looks: AccountPictureLooks
}

// The name stands beside it, so a screen reader passes the picture over.
export function AccountPicture({ account, looks }: AccountPictureProps) {
  const { name, photo, person, kind = 'person' } = account

  if (kind == 'workspace') {
    return (
      <View aria-hidden={true} style={looks.workspace}>
        <Text allowFontScaling={false} style={looks.workspaceLetters}>
          {readInitials(name)}
        </Text>
        {photo != null && (
          <AvatarImage src={photo} style={looks.workspacePhoto} />
        )}
      </View>
    )
  }

  return (
    <View aria-hidden={true}>
      <Avatar
        blinks={false}
        entrance="none"
        name={name}
        person={person}
        size="lg"
      >
        {photo != null && <AvatarImage src={photo} />}
      </Avatar>
    </View>
  )
}
