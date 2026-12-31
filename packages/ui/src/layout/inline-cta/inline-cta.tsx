import { StyleSheet, View } from 'react-native'

import { Button, readButtonHeight } from '../../buttons/button/button'
import { StatusButton } from '../../buttons/status-button/status-button'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { CheckMark } from '../../icons/check-mark'
import { Icon } from '../../icons/icon/icon'
import { Text } from '../../words-and-labels/text/text'
import {
  InlineCtaBox,
  type InlineCtaProps,
  type InlineCtaQuestionProps,
  type InlineCtaReceiptProps,
} from './parts'

export type { InlineCtaProps } from './parts'

// One question with one answer. The pressed button shrinks into the sign of a
// line that says what happened, and the rest of the room goes back to the page.
export function InlineCta(settings: InlineCtaProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <InlineCtaBox
      {...settings}
      Question={Question}
      Receipt={Receipt}
      placeStyle={styles.place}
      cardStyle={styles.card}
      windowStyle={styles.window}
      seal={{
        buttonHeight: readButtonHeight(design, BUTTON_SIZE),
        buttonRadius: design.radiusMedium,
        signSize: SIGN_SIZE,
        signInset: design.dialogGap,
        sealStyle: styles.seal,
        sealLabelStyle: styles.sealLabel,
        sealCheck: <CheckMark color={design.primaryForeground} />,
      }}
    />
  )
}

// The prompt before the press.
function Question({
  title,
  description,
  icon,
  children,
  actionLabel,
  closeLabel,
  failedLabel,
  isSending,
  isDisabled,
  hasSealInstead,
  onAction,
  onClose,
  onAnswerLayout,
}: InlineCtaQuestionProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  let buttonStatus: 'loading' | 'idle' = 'idle'

  if (isSending) {
    buttonStatus = 'loading'
  }

  return (
    <View style={styles.question}>
      <View style={styles.copy}>
        {icon != null && (
          <View aria-hidden={true} style={styles.icon}>
            <Icon color={design.foreground} name={icon} />
          </View>
        )}

        <View style={styles.words}>
          <Text style={styles.title}>{title}</Text>

          {failedLabel != null && (
            <Text style={styles.failed}>{failedLabel}</Text>
          )}

          {failedLabel == null && description != null && (
            <Text style={styles.description}>{description}</Text>
          )}

          {children != null && <View style={styles.needed}>{children}</View>}
        </View>
      </View>

      <View
        onLayout={onAnswerLayout}
        style={[styles.answers, children != null && styles.answersBesideField]}
      >
        <View style={hasSealInstead && styles.hidden}>
          <StatusButton
            disabled={isDisabled}
            entrance="none"
            label={actionLabel}
            onPress={onAction}
            size={BUTTON_SIZE}
            status={buttonStatus}
          />
        </View>

        {closeLabel != null && (
          <Button
            disabled={isSending}
            entrance="none"
            label={closeLabel}
            onPress={onClose}
            size="sm"
            variant="ghost"
          />
        )}
      </View>
    </View>
  )
}

// The one line that is left after the press.
function Receipt({
  doneLabel,
  undoLabel,
  hasSealInstead,
  onUndo,
}: InlineCtaReceiptProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <View style={styles.receipt}>
      <View
        aria-hidden={true}
        style={[styles.sign, hasSealInstead && styles.hidden]}
      >
        <CheckMark color={design.primaryForeground} />
      </View>

      <Text style={styles.doneLabel}>{doneLabel}</Text>

      {undoLabel != null && (
        <Button
          entrance="none"
          label={undoLabel}
          onPress={onUndo}
          size="sm"
          variant="ghost"
        />
      )}
    </View>
  )
}

const BUTTON_SIZE = 'lg'
const WIDEST_PROMPT = 640
const SIGN_SIZE = 24
// With less room than this, the button takes a line of its own.
const COMFORTABLE_COPY_WIDTH = 260
// The copy takes the room that is left, and an own line belongs to the button.
const TAKES_MOST_ROOM = 1000

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    place: {
      width: '100%',
      maxWidth: WIDEST_PROMPT,
    },
    card: {
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    // Cuts what folds away at the corners of the card.
    window: {
      borderRadius: design.radiusExtraLarge,
    },
    hidden: {
      opacity: 0,
    },
    question: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: design.dialogGap,
      padding: design.dialogGap,
    },
    copy: {
      flexGrow: TAKES_MOST_ROOM,
      flexShrink: 1,
      flexBasis: COMFORTABLE_COPY_WIDTH,
      flexDirection: 'row',
      gap: design.dialogGap - design.captionGap / 2,
    },
    icon: {
      paddingTop: 1,
    },
    words: {
      flex: 1,
      minWidth: 0,
      gap: design.captionGap / 2,
    },
    title: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
      lineHeight: Math.round(design.bodySize * 1.35),
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: Math.round(design.labelSize * 1.45),
    },
    failed: {
      color: design.destructiveInk,
      fontSize: design.labelSize,
      lineHeight: Math.round(design.labelSize * 1.45),
    },
    needed: {
      marginTop: design.actionGap,
    },
    // On a phone a row wraps only when a second child may shrink as well.
    answers: {
      flexGrow: 1,
      flexShrink: 1,
      gap: design.captionGap,
    },
    answersBesideField: {
      alignSelf: 'flex-end',
    },
    receipt: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.dialogGap - design.captionGap / 2,
      minHeight: SIGN_SIZE + design.dialogGap * 2,
      paddingStart: design.dialogGap,
      paddingEnd: design.actionGap,
      paddingVertical: design.actionGap,
    },
    sign: {
      width: SIGN_SIZE,
      height: SIGN_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: SIGN_SIZE / 2,
      backgroundColor: design.primary,
    },
    doneLabel: {
      flex: 1,
      minWidth: 0,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: Math.round(design.labelSize * 1.45),
    },
    // The button on its way to the sign. Its place is worked out as it moves.
    seal: {
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: design.primary,
    },
    sealLabel: {
      color: design.primaryForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return styles
}

prepareStyles(createStyles)
