import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { Icon } from './icon'
import { Illustration } from './illustration'
import type { IllustrationScene } from './illustration-stage'
import { ScreenButton } from './screen-button'
import { ScreenFrame, type ScreenInsets } from './screen-frame'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { type ScreenAnswer, useScreenSend } from './use-screen-send'

// What the cart, the checkout and the tracking of an order share.
export type OrderScreenStatus = 'ready' | 'loading' | 'offline' | 'failed'

interface ProblemLineProps {
  message: string
}

export function ProblemLine({ message }: ProblemLineProps) {
  const theme = useTheme()
  const looks = useLooks(describeLooks)

  return (
    <View role="alert" style={looks.problem}>
      <Icon color={theme.destructive} height={16} name="warning" width={16} />
      <Text style={looks.problemWords}>{message}</Text>
    </View>
  )
}

interface OrderPictureProps {
  scene: IllustrationScene
  status?: 'empty' | 'error'
}

export function OrderPicture({ scene, status = 'empty' }: OrderPictureProps) {
  const looks = useLooks(describeLooks)

  return (
    <Illustration
      entrance="none"
      status={status}
      style={looks.picture}
      subject={scene}
    />
  )
}

interface LoadFailedWords {
  failedTitle: string
  failedLine: string
  failed: string
  tryAgain: string
}

interface LoadFailedProps {
  scene: IllustrationScene
  words: LoadFailedWords
  onRetry: (() => ScreenAnswer | Promise<ScreenAnswer>) | undefined
  backLabel: string
  onBack: (() => void) | undefined
  insets: ScreenInsets | undefined
  style: StyleProp<ViewStyle>
}

export function LoadFailed({
  scene,
  words,
  onRetry,
  ...frame
}: LoadFailedProps) {
  const looks = useLooks(describeLooks)
  const { isSending, problem, send } = useScreenSend(words.failed)
  let retryPart: ReactNode = null

  if (onRetry != null) {
    retryPart = (
      <View style={looks.retry}>
        {problem != null && <ProblemLine message={problem.message} />}
        <ScreenButton
          isWaiting={isSending}
          label={words.tryAgain}
          onPress={function tryAgain() {
            send(onRetry)
          }}
        />
      </View>
    )
  }

  return (
    <ScreenFrame
      {...frame}
      footer={retryPart}
      line={words.failedLine}
      picture={<OrderPicture scene={scene} status="error" />}
      title={words.failedTitle}
    />
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    problem: {
      flexDirection: 'row',
      gap: 8,
    },
    problemWords: {
      flex: 1,
      color: theme.destructive,
      fontSize: 14,
      lineHeight: 18,
    },
    // The drawing has empty room around it. Without that room it starts where
    // the title starts.
    picture: {
      alignSelf: 'flex-start',
      marginStart: -32,
    },
    retry: {
      gap: 12,
    },
  })

  return looks
}

prepareLooks(describeLooks)
