import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { prepareStyles, useStyles } from '../design/touchmade'
import { CallButton } from './call-button'
import {
  type IncomingCallWords,
  useIncomingCallWords,
} from './incoming-call-screen/words'

interface CallAnswerButtonsProps {
  kind?: 'voice' | 'video'
  // The call is being taken: only Accept shows that it works on it.
  waiting?: boolean
  // The buttons lie on a picture.
  onPicture?: boolean
  words?: Partial<IncomingCallWords> | undefined
  onAccept: (answered: 'voice' | 'video') => void
  onDecline: () => void
  // Without it, there is no button.
  onSilence?: (() => void) | undefined
  onMessage?: (() => void) | undefined
  style?: StyleProp<ViewStyle>
}

// Accept and decline, with the smaller things to do over them.
export function CallAnswerButtons({
  kind = 'voice',
  waiting = false,
  onPicture = false,
  words: passedWords,
  onAccept,
  onDecline,
  onSilence,
  onMessage,
  style,
}: CallAnswerButtonsProps) {
  const styles = useStyles(createStyles)
  const words = useIncomingCallWords(passedWords)
  let acceptIcon: 'phone' | 'video' = 'phone'

  if (kind == 'video') {
    acceptIcon = 'video'
  }

  return (
    <View style={[styles.actions, style]}>
      <View style={styles.smallActions}>
        {onSilence != null && (
          <CallButton
            disabled={waiting}
            isOnPicture={onPicture}
            icon="bell-off"
            label={words.silence}
            onPress={onSilence}
          />
        )}
        {onMessage != null && (
          <CallButton
            disabled={waiting}
            isOnPicture={onPicture}
            icon="chat"
            label={words.answerWithMessage}
            onPress={onMessage}
          />
        )}
        {kind == 'video' && (
          <CallButton
            disabled={waiting}
            isOnPicture={onPicture}
            icon="video"
            isCrossed={true}
            label={words.withoutVideo}
            onPress={function acceptWithoutVideo() {
              onAccept('voice')
            }}
          />
        )}
      </View>

      <View style={styles.mainActions}>
        <CallButton
          disabled={waiting}
          icon="phone"
          isOnPicture={onPicture}
          label={words.decline}
          size="lg"
          variant="end"
          onPress={onDecline}
        />
        <CallButton
          icon={acceptIcon}
          isOnPicture={onPicture}
          isWaiting={waiting}
          label={words.accept}
          size="lg"
          variant="accept"
          onPress={function acceptCall() {
            onAccept(kind)
          }}
        />
      </View>
    </View>
  )
}

function createStyles() {
  const styles = StyleSheet.create({
    actions: {
      gap: 28,
    },
    smallActions: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 12,
    },
    mainActions: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
    },
  })

  return styles
}

prepareStyles(createStyles)
