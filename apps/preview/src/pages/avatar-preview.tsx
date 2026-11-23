import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from 'base-native/avatar'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/avatar.json'

export function AvatarPreview() {
  return (
    <View style={looks.row}>
      <AvatarGroup>
        <Avatar>
          <AvatarImage
            alt={copy.brokenImageLabel}
            src={copy.brokenImageAddress}
          />
          <AvatarFallback>{copy.fallbackLetters}</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>{copy.secondLetters}</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>{copy.extraCount}</AvatarGroupCount>
      </AvatarGroup>

      <Avatar>
        <AvatarFallback>{copy.badgeLetters}</AvatarFallback>
        <AvatarBadge />
      </Avatar>
    </View>
  )
}

const looks = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.dialogGap,
  },
})
