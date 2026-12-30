import { StyleSheet, View } from 'react-native'
import { Button } from '../buttons/button'
import { type ButtonStatus, StatusButton } from '../buttons/status-button'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { CheckMark } from '../icons/check-mark'
import { Icon } from '../icons/icon'
import { Badge } from '../words-and-labels/badge'
import { Text } from '../words-and-labels/text'
import {
  type SignedInDevice,
  writeAppAndPlace,
} from './signed-in-devices-rules'
import type { SignedInDevicesWords } from './signed-in-devices-words'
import type { SignOutStep } from './use-device-sign-out'

interface DeviceRowProps {
  device: SignedInDevice
  words: SignedInDevicesWords
  // Null on a page that doesn't know the time yet.
  lastActive: string | null
  isThisDevice: boolean
  step: SignOutStep | null
  // Without it there is no button, such as for this device.
  onSignOut?: (() => void) | undefined
}

export function DeviceRow({
  device,
  words,
  lastActive,
  isThisDevice,
  step,
  onSignOut,
}: DeviceRowProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const { name, icon = 'globe' } = device
  const isGone = step == 'left'
  let buttonStatus: ButtonStatus = 'idle'

  if (step == 'leaving') {
    buttonStatus = 'loading'
  }

  return (
    <View style={styles.row}>
      <View aria-hidden={true} style={[styles.picture, isGone && styles.quiet]}>
        <Icon color={design.foreground} height={20} name={icon} width={20} />
      </View>

      <View style={styles.words}>
        <View style={styles.nameLine}>
          <Text style={[styles.name, isGone && styles.goneName]}>{name}</Text>
          {isThisDevice && (
            <Badge entrance="none" variant="secondary">
              {words.thisDevice}
            </Badge>
          )}
        </View>
        <Text style={styles.line}>
          {writeAppAndPlace(device, words.unknownPlace)}
        </Text>
        {lastActive != null && isGone == false && (
          <Text style={styles.line}>{lastActive}</Text>
        )}
      </View>

      {isGone && (
        <View style={styles.gone}>
          <CheckMark color={design.mutedForeground} />
          <Text style={styles.line}>{words.signedOut}</Text>
        </View>
      )}

      {isGone == false && onSignOut != null && (
        <StatusButton
          entrance="none"
          label={words.signOut}
          size="sm"
          status={buttonStatus}
          variant="outline"
          onPress={onSignOut}
        />
      )}
    </View>
  )
}

interface SignOutQuestionProps {
  question: string
  words: SignedInDevicesWords
  onCancel: () => void
  onSignOut: () => void
}

// Nobody can take a sign-out back, so it asks first. The safe answer comes
// first, where the focus of the keys lands.
export function SignOutQuestion({
  question,
  words,
  onCancel,
  onSignOut,
}: SignOutQuestionProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.question}>
      <View style={styles.questionWords}>
        <Text style={styles.name}>{question}</Text>
        <Text style={styles.line}>{words.warning}</Text>
      </View>

      <View style={styles.answers}>
        <Button
          entrance="none"
          label={words.cancel}
          size="sm"
          variant="outline"
          onPress={onCancel}
        />
        <Button
          entrance="none"
          label={words.signOut}
          size="sm"
          variant="destructive"
          onPress={onSignOut}
        />
      </View>
    </View>
  )
}

const PICTURE_SIDE = 40
const ROW_PADDING = 12
const ROW_GAP = 12

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: ROW_GAP,
      padding: ROW_PADDING,
    },
    picture: {
      width: PICTURE_SIDE,
      height: PICTURE_SIDE,
      alignSelf: 'flex-start',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    quiet: {
      opacity: design.disabledOpacity,
    },
    words: {
      flex: 1,
      minWidth: 0,
      gap: 1,
    },
    nameLine: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      columnGap: 8,
      rowGap: 2,
    },
    name: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: Math.round(design.labelSize * 1.4),
    },
    goneName: {
      color: design.mutedForeground,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    gone: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    question: {
      gap: ROW_GAP,
      padding: ROW_PADDING,
    },
    questionWords: {
      gap: 1,
    },
    answers: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: design.actionGap,
    },
  })

  return styles
}

prepareStyles(createStyles)
