import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { prepareStyles, useStyles } from '../design/touchmade'
import { CallButton } from './call-button'
import { type CallWords, useCallWords } from './call-screen/words'

interface CallButtonsProps {
  // What the microphone, the speaker and the camera really do. A press only
  // asks the app, and without its callback there is no button.
  muted?: boolean
  onMutedChange?: ((muted: boolean) => void) | undefined
  speaker?: boolean
  onSpeakerChange?: ((speaker: boolean) => void) | undefined
  video?: boolean
  onVideoChange?: ((video: boolean) => void) | undefined
  // Takes the place of the speaker: a video call is always on the speaker.
  onFlipCamera?: (() => void) | undefined
  onHangUp: () => void
  // The buttons lie on a video.
  onPicture?: boolean
  words?: Partial<CallWords> | undefined
  style?: StyleProp<ViewStyle>
}

// Mute, speaker or camera turn, video and hang up.
export function CallButtons({
  muted: isMuted = false,
  onMutedChange,
  speaker: isOnSpeaker = false,
  onSpeakerChange,
  video: isFilming = false,
  onVideoChange,
  onFlipCamera,
  onHangUp,
  onPicture = false,
  words: passedWords,
  style,
}: CallButtonsProps) {
  const styles = useStyles(createStyles)
  const words = useCallWords(passedWords)
  let muteLabel = words.mute

  if (isMuted) {
    muteLabel = words.muted
  }

  return (
    <View style={[styles.buttons, style]}>
      {onMutedChange != null && (
        <CallButton
          icon="microphone"
          isCrossed={isMuted}
          isOnPicture={onPicture}
          label={muteLabel}
          pressed={isMuted}
          variant={pickSwitchVariant(isMuted)}
          onPress={function toggleMuted() {
            onMutedChange(isMuted == false)
          }}
        />
      )}

      {onFlipCamera != null && (
        <CallButton
          icon="refresh"
          isOnPicture={onPicture}
          label={words.flip}
          onPress={onFlipCamera}
        />
      )}

      {onFlipCamera == null && onSpeakerChange != null && (
        <CallButton
          icon="volume"
          isOnPicture={onPicture}
          label={words.speaker}
          pressed={isOnSpeaker}
          variant={pickSwitchVariant(isOnSpeaker)}
          onPress={function toggleSpeaker() {
            onSpeakerChange(isOnSpeaker == false)
          }}
        />
      )}

      {onVideoChange != null && (
        <CallButton
          icon="video"
          isOnPicture={onPicture}
          label={words.video}
          pressed={isFilming}
          variant={pickSwitchVariant(isFilming)}
          onPress={function toggleVideo() {
            onVideoChange(isFilming == false)
          }}
        />
      )}

      <CallButton
        icon="phone"
        isOnPicture={onPicture}
        label={words.end}
        variant="end"
        onPress={onHangUp}
      />
    </View>
  )
}

function pickSwitchVariant(isOn: boolean) {
  if (isOn) {
    return 'on'
  }

  return 'quiet'
}

function createStyles() {
  const styles = StyleSheet.create({
    buttons: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 4,
      paddingHorizontal: 8,
    },
  })

  return styles
}

prepareStyles(createStyles)
