import { Pressable, StyleSheet } from 'react-native'
import { Icon, type IconName } from 'touchmade/icon'

import copy from '@/copy/app-kit.json'
import { docsColors } from '@/docs/theme/docs-colors'

// The shelf finds the crosses by it, to move the keys on to the next one.
export const REMOVE_SIGN = 'remove-sign'

interface TileSignProps {
  icon: IconName
  label: string
  // Unseen it still takes the keys, and that shows it.
  isShown: boolean
  testID?: string
  onPress: () => void
}

interface LockSignProps {
  title: string
  isLocked: boolean
  isShown: boolean
  onPress: () => void
}

// A small round button on the corner of a picture. It wears the colors of the
// page, because the picture below can have any.
export function TileSign({
  icon,
  label,
  isShown,
  testID,
  onPress,
}: TileSignProps) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={[styles.sign, isShown == false && styles.unseenSign]}
      testID={testID}
      onPress={onPress}
    >
      <Icon color={docsColors.reading} name={icon} width={13} />
    </Pressable>
  )
}

// A locked piece stays when Random changes the rest.
export function LockSign({ title, isLocked, isShown, onPress }: LockSignProps) {
  if (isLocked) {
    return (
      <TileSign
        icon="lock"
        isShown={isShown}
        label={copy.unlock.replace('{title}', title)}
        onPress={onPress}
      />
    )
  }

  return (
    <TileSign
      icon="unlock"
      isShown={isShown}
      label={copy.lock.replace('{title}', title)}
      onPress={onPress}
    />
  )
}

const SIGN_SIDE = 24

const styles = StyleSheet.create({
  sign: {
    width: SIGN_SIDE,
    height: SIGN_SIDE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: SIGN_SIDE / 2,
    backgroundColor: docsColors.surface,
    boxShadow: `0 0 0 1px ${docsColors.hairline}, 0 1px 3px rgba(0, 0, 0, 0.14)`,
  },
  unseenSign: {
    opacity: 0,
  },
})
