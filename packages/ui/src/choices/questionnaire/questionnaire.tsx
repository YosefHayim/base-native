import type { ReactNode } from 'react'
import {
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { drawFocusRing } from '../../design/design/design'
import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { Text } from '../../words-and-labels/text/text'
import {
  ChoiceButton,
  ChoiceGroup,
  LaterButton,
  PreviousButton,
  type QuestionnaireActionProps,
  QuestionnaireBox,
  type QuestionnaireChoiceProps,
  type QuestionnaireChoicesProps,
  QuestionnaireField,
  type QuestionnaireInputProps,
  type QuestionnaireItemProps,
  type QuestionnaireProgressProps,
  type QuestionnaireProps,
  QuestionnaireStep,
  StepCounter,
  SubmitButton,
} from './parts'

interface QuestionnaireWordsProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface QuestionnaireErrorProps {
  children?: ReactNode
  style?: StyleProp<TextStyle>
}

interface QuestionnaireActionsProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function Questionnaire({ style, ...settings }: QuestionnaireProps) {
  const styles = useStyles(createStyles)

  return (
    <QuestionnaireBox
      {...settings}
      stepType={QuestionnaireItem}
      style={[styles.root, style]}
    />
  )
}

export function QuestionnaireProgress({
  style,
  ...settings
}: QuestionnaireProgressProps) {
  const styles = useStyles(createStyles)

  return <StepCounter {...settings} style={[styles.progress, style]} />
}

// One step, with its question and its choices.
export function QuestionnaireItem({
  style,
  ...settings
}: QuestionnaireItemProps) {
  const styles = useStyles(createStyles)

  return <QuestionnaireStep {...settings} style={[styles.step, style]} />
}

export function QuestionnaireTitle({
  children,
  style,
}: QuestionnaireWordsProps) {
  const styles = useStyles(createStyles)

  return <Text style={[styles.title, style]}>{children}</Text>
}

export function QuestionnaireDescription({
  children,
  style,
}: QuestionnaireWordsProps) {
  const styles = useStyles(createStyles)

  return <Text style={[styles.description, style]}>{children}</Text>
}

export function QuestionnaireChoices({
  style,
  ...settings
}: QuestionnaireChoicesProps) {
  const styles = useStyles(createStyles)

  return <ChoiceGroup {...settings} style={[styles.choices, style]} />
}

export function QuestionnaireChoice(settings: QuestionnaireChoiceProps) {
  const styles = useStyles(createStyles)

  return (
    <ChoiceButton
      {...settings}
      boxStyle={styles.choice}
      chosenStyle={styles.choiceChosen}
      pressedStyle={styles.choicePressed}
      fillStyle={styles.choiceFill}
      markSlotStyle={styles.markSlot}
      emptyMarkStyle={styles.emptyMark}
      wordsStyle={styles.choiceWords}
      labelStyle={styles.choiceLabel}
    />
  )
}

export function QuestionnaireChoiceDescription({
  children,
  style,
}: QuestionnaireWordsProps) {
  const styles = useStyles(createStyles)

  return <Text style={[styles.choiceDetail, style]}>{children}</Text>
}

export function QuestionnaireInput({
  style,
  ...settings
}: QuestionnaireInputProps) {
  const styles = useStyles(createStyles)

  return (
    <QuestionnaireField
      {...settings}
      focusedStyle={styles.fieldFocused}
      style={[styles.field, style]}
    />
  )
}

export function QuestionnaireError({
  children,
  style,
}: QuestionnaireErrorProps) {
  const styles = useStyles(createStyles)

  if (children == null) {
    return null
  }

  return <Text style={[styles.error, style]}>{children}</Text>
}

export function QuestionnaireActions({
  children,
  style,
}: QuestionnaireActionsProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.actions, style]}>{children}</View>
}

export function QuestionnairePrevious(settings: QuestionnaireActionProps) {
  const looks = useOutlineLooks()

  return <PreviousButton {...settings} {...looks} />
}

export function QuestionnaireSkip(settings: QuestionnaireActionProps) {
  const looks = useOutlineLooks()

  return <LaterButton {...settings} {...looks} />
}

export function QuestionnaireNext(settings: QuestionnaireActionProps) {
  const looks = usePrimaryLooks()

  return <LaterButton {...settings} {...looks} />
}

export function QuestionnaireSubmit(settings: QuestionnaireActionProps) {
  const looks = usePrimaryLooks()

  return <SubmitButton {...settings} {...looks} />
}

// Previous and skip.
function useOutlineLooks() {
  const styles = useStyles(createStyles)

  return {
    restingStyle: [styles.action, styles.outlinePlate],
    pressedStyle: [styles.action, styles.outlinePressed],
    disabledStyle: styles.disabled,
    wordsStyle: styles.outlineWords,
  }
}

// Next and submit.
function usePrimaryLooks() {
  const styles = useStyles(createStyles)

  return {
    restingStyle: [styles.action, styles.primaryPlate],
    pressedStyle: [styles.action, styles.primaryPressed],
    wordsStyle: styles.primaryWords,
  }
}

const LABEL_WEIGHT = '500'
const TITLE_WEIGHT = '600'

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    root: {
      flexDirection: 'column',
      gap: design.dialogGap,
      width: '100%',
    },
    progress: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: LABEL_WEIGHT,
    },
    step: {
      flexDirection: 'column',
      gap: design.dialogGap,
    },
    title: {
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: TITLE_WEIGHT,
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    choices: {
      flexDirection: 'column',
      gap: design.actionGap,
    },
    choice: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: design.actionGap,
      minHeight: design.controlHeight,
      paddingVertical: design.actionGap,
      paddingHorizontal: design.fieldPaddingHorizontal,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      overflow: 'hidden',
      backgroundColor: design.transparent,
    },
    choiceFill: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: design.accent,
      borderRadius: design.radiusMedium,
    },
    markSlot: {
      width: design.switchThumb,
      height: design.switchThumb,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyMark: {
      width: 16,
      height: 16,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: design.emptyControl,
    },
    choiceChosen: {
      borderColor: design.chosenControl,
    },
    choicePressed: {
      opacity: 0.7,
    },
    choiceWords: {
      flexGrow: 1,
      flexShrink: 1,
      gap: design.captionGap,
    },
    choiceLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: design.switchThumb,
      fontWeight: LABEL_WEIGHT,
    },
    choiceDetail: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    fieldFocused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    field: {
      width: '100%',
      height: design.controlHeight,
      paddingHorizontal: design.fieldPaddingHorizontal,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
      color: design.foreground,
      fontSize: design.labelSize,
    },
    error: {
      color: design.destructiveInk,
      fontSize: design.labelSize,
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      width: '100%',
    },
    action: {
      height: design.controlHeight,
      paddingHorizontal: design.buttonPaddingHorizontal,
      borderRadius: design.radiusMedium,
      alignItems: 'center',
      justifyContent: 'center',
    },
    outlinePlate: {
      backgroundColor: design.background,
      borderWidth: 1,
      borderColor: design.border,
    },
    outlinePressed: {
      backgroundColor: design.accent,
    },
    primaryPlate: {
      backgroundColor: design.primary,
    },
    primaryPressed: {
      backgroundColor: design.primaryPressed,
    },
    outlineWords: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: LABEL_WEIGHT,
    },
    primaryWords: {
      color: design.primaryForeground,
      fontSize: design.labelSize,
      fontWeight: LABEL_WEIGHT,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return styles
}

prepareStyles(createStyles)
