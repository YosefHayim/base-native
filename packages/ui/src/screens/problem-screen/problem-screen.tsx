import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import type { ScreenAnswer } from '../../hooks/use-screen-send'
import { CheckIcon } from '../../icons/single/check-glyph'
import { Text } from '../../words-and-labels/text/text'
import { BackAtTime } from '../back-at-time/back-at-time'
import { ProblemDrawing } from '../problem-drawing'
import { ProblemReference } from '../problem-reference/problem-reference'
import { ScreenButton } from '../screen-button'
import { ScreenFrame } from '../screen-frame'
import type { ScreenInsets } from '../screen-insets'
import { pickProblemWords, useProblemRetry } from './parts'
import { type ProblemKind, type ProblemWords, useProblemWords } from './words'

export type { ProblemKind, ProblemWords } from './words'

interface ProblemScreenProps {
  kind: ProblemKind
  // Return nothing when it works again, or the problem to show.
  onRetry?: (() => ScreenAnswer | Promise<ScreenAnswer>) | undefined
  // Opens the page of your app in the store.
  onUpdate?: (() => void) | undefined
  onGoBack?: (() => void) | undefined
  onReport?: (() => void) | undefined
  // The button under the good news, once onRetry worked.
  onDone?: (() => void) | undefined
  // When the maintenance ends. The screen checks by itself at that time.
  backAt?: Date | undefined
  // What support needs to find this problem. A press copies it.
  reference?: string | undefined
  // A phone has no clipboard without a package, so the app copies.
  onCopyReference?: ((reference: string) => void | Promise<void>) | undefined
  words?: Partial<ProblemWords> | undefined
  picture?: ReactNode
  insets?: ScreenInsets | undefined
  style?: StyleProp<ViewStyle>
}

export function ProblemScreen({
  kind,
  onRetry,
  onUpdate,
  onGoBack,
  onReport,
  onDone,
  backAt,
  reference,
  onCopyReference,
  words: passedWords,
  picture,
  insets,
  style,
}: ProblemScreenProps) {
  const appWords = useProblemWords()
  const words = { ...pickProblemWords(kind, appWords), ...passedWords }
  const styles = useStyles(createStyles)
  const retry = useProblemRetry({ kind, words, onRetry })

  if (retry.isFixed) {
    return (
      <ScreenFrame
        footer={
          onDone != null && <ScreenButton label={words.goOn} onPress={onDone} />
        }
        insets={insets}
        line={words.fixedLine}
        picture={<FixedSign />}
        placement="middle"
        style={style}
        title={words.fixedTitle}
      />
    )
  }

  let mainPress: (() => void) | undefined
  let secondPress = onGoBack

  if (onRetry != null) {
    mainPress = retry.tryAgain
  }

  if (kind == 'update') {
    mainPress = onUpdate
  }

  if (kind == 'not-found') {
    mainPress = onGoBack
    secondPress = undefined
  }

  // Each area below is its own element. To take one out, delete it.
  return (
    <ScreenFrame
      footer={
        <View style={styles.ways}>
          <View accessibilityLiveRegion="polite">
            {retry.problem != null && (
              <Text style={styles.failed}>{retry.problem.message}</Text>
            )}
          </View>

          {retry.triesByItself && (
            <Text style={[styles.trying, retry.isSending && styles.hidden]}>
              {words.tryingIn(retry.secondsLeft)}
            </Text>
          )}

          {mainPress != null && (
            <ScreenButton
              isWaiting={retry.isSending}
              label={words.main}
              onPress={mainPress}
            />
          )}

          {secondPress != null && (
            <ScreenButton
              label={words.goBack}
              variant="outline"
              onPress={secondPress}
            />
          )}

          {onReport != null && (
            <ScreenButton
              label={words.report}
              variant="quiet"
              onPress={onReport}
            />
          )}
        </View>
      }
      insets={insets}
      line={words.line}
      picture={picture ?? <ProblemDrawing kind={kind} />}
      placement="middle"
      style={style}
      title={words.title}
    >
      {backAt != null && kind == 'maintenance' && (
        <BackAtTime
          backAt={backAt}
          words={passedWords}
          onTimeReached={retry.tryAgain}
        />
      )}

      {reference != null && (
        <ProblemReference
          reference={reference}
          words={passedWords}
          onCopy={onCopyReference}
        />
      )}
    </ScreenFrame>
  )
}

function FixedSign() {
  const design = useDesign()
  const styles = useStyles(createStyles)

  return (
    <View style={styles.fixedSign}>
      <CheckIcon
        color={design.primaryForeground}
        height={28}
        strokeWidth={2}
        width={28}
      />
    </View>
  )
}

const SIGN_SIDE = 56

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    ways: {
      gap: 8,
    },
    failed: {
      color: design.destructiveInk,
      fontSize: 14,
      lineHeight: 20,
      textAlign: 'center',
    },
    trying: {
      paddingBottom: 4,
      color: design.mutedForeground,
      fontSize: 14,
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
      textAlign: 'center',
    },
    hidden: {
      opacity: 0,
    },
    fixedSign: {
      width: SIGN_SIDE,
      height: SIGN_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: SIGN_SIDE / 2,
      backgroundColor: design.primary,
    },
  })

  return styles
}

prepareStyles(createStyles)
