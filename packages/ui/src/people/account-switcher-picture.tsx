import { StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { readInitials } from '../overlays/share-sheet-rules'
import { Text } from '../words-and-labels/text'
import type { SwitcherAccount } from './account-switcher-rules'
import { Avatar, AvatarImage } from './avatar'

interface AccountPictureProps {
  account: SwitcherAccount
}

// The name stands beside it, so a screen reader passes the picture over.
export function AccountPicture({ account }: AccountPictureProps) {
  const styles = useStyles(createStyles)
  const { name, photo, person, kind = 'person' } = account

  if (kind == 'workspace') {
    return (
      <View aria-hidden={true} style={styles.workspace}>
        <Text allowFontScaling={false} style={styles.letters}>
          {readInitials(name)}
        </Text>
        {photo != null && <AvatarImage src={photo} style={styles.photo} />}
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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    workspace: {
      width: design.controlHeightLarge,
      height: design.controlHeightLarge,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    photo: {
      borderRadius: design.radiusLarge,
    },
    letters: {
      color: design.secondaryForeground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)
