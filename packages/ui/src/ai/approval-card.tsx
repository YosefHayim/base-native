import { type ReactNode, useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { Button } from '../buttons/button'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { Announcement } from '../device/announcement'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useOwnValue } from '../hooks/use-own-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { Text } from '../words-and-labels/text'
import { ApprovalAnswer } from './approval-card-answer'
import { ChangeRow, HoldLine } from './approval-card-change-row'
import { HoldButton, pickHoldColors } from './approval-card-hold-button'
import {
  type ApprovalChange,
  type ApprovalRisk,
  type ApprovalValue,
  type ApprovalWords,
  countRiskBars,
  RAIL_GAP,
  RAIL_WIDTH,
} from './approval-card-rules'

export type { ApprovalChange, ApprovalRisk, ApprovalValue, ApprovalWords }

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    approvalCard: ApprovalCardWords
  }
}

interface ApprovalCardWords extends ApprovalWords {
  lowRisk: string
  mediumRisk: string
  highRisk: string
}

const englishWords = {
  hold: 'Hold to approve',
  pressAgain: 'Press again',
  decline: 'Decline',
  approved: 'Approved',
  declined: 'Declined',
  expired: 'Expired',
  before: 'Before',
  after: 'After',
  lowRisk: 'Low risk',
  mediumRisk: 'Medium risk',
  highRisk: 'High risk',
  // Only heard, with a screen reader.
  hint: 'Press and hold to approve',
}

interface ApprovalCardProps {
  title: string
  changes: readonly ApprovalChange[]
  description?: string
  icon?: ReactNode
  risk?: ApprovalRisk
  riskLabel?: string
  value?: ApprovalValue
  defaultValue?: ApprovalValue
  onValueChange?: (value: ApprovalValue) => void
  timeLabel?: string
  words?: SomeWords<ApprovalCardWords>
  style?: StyleProp<ViewStyle>
}

interface RiskLineProps {
  risk: ApprovalRisk
  words: string
}

export function ApprovalCard({
  title,
  changes,
  description,
  icon = <PencilMark />,
  risk = 'low',
  riskLabel: passedRiskLabel,
  value,
  defaultValue = 'waiting',
  onValueChange,
  timeLabel,
  words: passedWords,
  style,
}: ApprovalCardProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const locale = useLocale()
  const timeScale = useTimeScale()

  const [shownValue, changeValue] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [pressTime, setPressTime] = useState('')
  const [buttonsWidth, setButtonsWidth] = useState(0)

  const shownLabels = useWords('approvalCard', englishWords, passedWords)
  const riskLabel = passedRiskLabel ?? pickRiskWords(risk, shownLabels)
  const answerWords = pickAnswerWords(shownValue, shownLabels)
  const isWaiting = shownValue == 'waiting'
  const isApproved = shownValue == 'approved'
  const holdColors = pickHoldColors(risk, design)
  const changeWords = changes.map(listChangeWords)
  const question = JSON.stringify([
    title,
    description,
    risk,
    riskLabel,
    changeWords,
  ])

  // How much of the hold is done. The button, the line and the ticks follow it.
  const progress = useAnimatedValue(Number(isApproved))

  useEffect(
    function followAnswer() {
      const settling = Animated.timing(progress, {
        toValue: Number(isApproved),
        duration: SETTLE_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      settling.start()
    },
    [isApproved, progress, timeScale],
  )

  function rememberButtonsWidth(event: LayoutChangeEvent) {
    if (isWaiting) {
      setButtonsWidth(event.nativeEvent.layout.width)
    }
  }

  function pickTime() {
    if (timeLabel != null) {
      return timeLabel
    }

    // Nobody pressed anything when a card expires.
    if (shownValue == 'expired') {
      return ''
    }

    return pressTime
  }

  function answer(nextValue: ApprovalValue) {
    setPressTime(readClock(locale))

    changeValue(nextValue)
  }

  function handleApprove() {
    answer('approved')
  }

  function handleDecline() {
    answer('declined')
  }

  function showChange(change: ApprovalChange, place: number) {
    return (
      <ChangeRow
        change={change}
        changeCount={changes.length}
        color={holdColors.plate}
        key={change.label}
        words={shownLabels}
        markColor={holdColors.ink}
        place={place}
        progress={progress}
        value={shownValue}
      />
    )
  }

  return (
    <View style={[styles.card, style]}>
      <View style={styles.head}>
        <View style={styles.rail}>
          <View style={styles.agent}>{icon}</View>
          {changes.length > 0 && (
            <HoldLine
              changeCount={changes.length}
              color={holdColors.plate}
              place={0}
              progress={progress}
            />
          )}
        </View>

        <View style={styles.heading}>
          <Text style={styles.title}>{title}</Text>
          {description != null && (
            <Text style={styles.description}>{description}</Text>
          )}
        </View>
      </View>

      {changes.map(showChange)}

      <RiskLine risk={risk} words={riskLabel} />

      <View onLayout={rememberButtonsWidth} style={styles.footer}>
        {isWaiting && (
          <>
            <Button
              entrance="none"
              label={shownLabels.decline}
              onPress={handleDecline}
              size="lg"
              style={styles.decline}
              variant="outline"
            />
            <HoldButton
              words={shownLabels}
              onApprove={handleApprove}
              progress={progress}
              question={question}
              risk={risk}
            />
          </>
        )}

        {isWaiting == false && (
          <ApprovalAnswer
            buttonsWidth={buttonsWidth}
            colors={holdColors}
            timeLabel={pickTime()}
            value={shownValue}
            words={answerWords}
          />
        )}
      </View>

      <Announcement words={answerWords} />
    </View>
  )
}

function RiskLine({ risk, words }: RiskLineProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const filledBarCount = countRiskBars(risk)

  let filledColor = design.foreground

  if (risk == 'high') {
    filledColor = design.destructive
  }

  function showBar(barHeight: number, place: number) {
    return (
      <View
        key={barHeight}
        style={[
          styles.riskBar,
          { height: barHeight },
          place < filledBarCount && { backgroundColor: filledColor },
        ]}
      />
    )
  }

  return (
    <View style={styles.risk}>
      <View style={styles.riskBars}>{RISK_BAR_HEIGHTS.map(showBar)}</View>
      <Text style={styles.riskWords}>{words}</Text>
    </View>
  )
}

function PencilMark() {
  const design = useDesign()

  return (
    <Svg fill="none" height={18} viewBox="0 0 24 24" width={18}>
      <Path
        d="M4 20l1-4.5L16.2 4.3a1.8 1.8 0 0 1 2.5 0l1 1a1.8 1.8 0 0 1 0 2.5L8.5 19 4 20zM14 6.5l3.5 3.5"
        stroke={design.foreground}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
      />
    </Svg>
  )
}

const SETTLE_MILLISECONDS = 320
const SPACE_BELOW_HEADING = 20
const RISK_BAR_HEIGHTS = [5, 9, 13]

function listChangeWords({ label, before, after }: ApprovalChange) {
  return [label, before, after]
}

function pickRiskWords(risk: ApprovalRisk, words: ApprovalCardWords): string {
  switch (risk) {
    case 'low':
      return words.lowRisk

    case 'medium':
      return words.mediumRisk

    case 'high':
      return words.highRisk
  }
}

function pickAnswerWords(value: ApprovalValue, words: ApprovalWords): string {
  switch (value) {
    case 'waiting':
      return ''

    case 'approved':
      return words.approved

    case 'declined':
      return words.declined

    case 'expired':
      return words.expired
  }
}

function readClock(locale: string | undefined): string {
  const clock = new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
  })

  return clock.format(new Date())
}

function createStyles(design: Design) {
  const riskLineHeight = design.labelSize + 4

  const styles = StyleSheet.create({
    card: {
      alignSelf: 'stretch',
      padding: design.dialogGap,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    decline: {
      flexGrow: 1,
    },
    head: {
      flexDirection: 'row',
      gap: RAIL_GAP,
    },
    rail: {
      width: RAIL_WIDTH,
      alignItems: 'center',
    },
    agent: {
      width: RAIL_WIDTH,
      height: RAIL_WIDTH,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    heading: {
      flex: 1,
      minHeight: RAIL_WIDTH + SPACE_BELOW_HEADING,
      justifyContent: 'center',
      gap: design.captionGap,
      paddingBottom: SPACE_BELOW_HEADING,
    },
    title: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: design.bodySize + 6,
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
    },
    risk: {
      flexDirection: 'row',
      gap: RAIL_GAP,
      marginTop: 20,
    },
    riskBars: {
      width: RAIL_WIDTH,
      height: riskLineHeight,
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'center',
      gap: 2,
      paddingBottom: 3,
    },
    riskBar: {
      width: 3,
      borderRadius: 1.5,
      backgroundColor: design.border,
    },
    riskWords: {
      flex: 1,
      color: design.foreground,
      fontSize: design.labelSize - 1,
      lineHeight: riskLineHeight,
    },
    // On a narrow card the two buttons stand on two lines, approving on top.
    footer: {
      flexDirection: 'row',
      flexWrap: 'wrap-reverse',
      gap: design.actionGap,
      marginTop: design.dialogGap,
    },
  })

  return styles
}

prepareStyles(createStyles)
