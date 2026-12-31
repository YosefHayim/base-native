import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import type { Design } from '../design/design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { WarningIcon } from '../icons/single/warning-glyph'
import { Illustration } from '../illustrations/illustration/illustration'
import type { IllustrationScene } from '../illustrations/illustration/stage'
import { Text } from '../words-and-labels/text/text'
import { ScreenButton } from './screen-button'
import { ScreenFrame } from './screen-frame'
import type { ScreenInsets } from './screen-insets'

// What the cart, the checkout and the tracking of an order share.
export type OrderScreenStatus = 'ready' | 'loading' | 'offline' | 'failed'

interface ProblemLineProps {
  message: string
}

export function ProblemLine({ message }: ProblemLineProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  return (
    <View role="alert" style={styles.problem}>
      <WarningIcon color={design.destructiveInk} height={16} width={16} />
      <Text style={styles.problemWords}>{message}</Text>
    </View>
  )
}

interface OrderPictureProps {
  scene: IllustrationScene
  status?: 'empty' | 'error'
}

export function OrderPicture({ scene, status = 'empty' }: OrderPictureProps) {
  return <Illustration entrance="none" status={status} subject={scene} />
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
  const styles = useStyles(createStyles)
  const { isSending, problem, send } = useScreenSend(words.failed)
  let retryPart: ReactNode = null

  if (onRetry != null) {
    retryPart = (
      <View style={styles.retry}>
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
      placement="middle"
      title={words.failedTitle}
    />
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    problem: {
      flexDirection: 'row',
      gap: 8,
    },
    problemWords: {
      flex: 1,
      color: design.destructiveInk,
      fontSize: 14,
      lineHeight: 18,
    },
    retry: {
      gap: 12,
    },
  })

  return styles
}

prepareStyles(createStyles)
