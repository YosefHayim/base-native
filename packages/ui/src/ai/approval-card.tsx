import { StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { Button } from '../buttons/button'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import { ApprovalAnswer } from './approval-card-answer'
import { ChangeRow, HoldLine } from './approval-card-change-row'
import { HoldButton, pickHoldColors } from './approval-card-hold-button'
import {
  ApprovalBox,
  type ApprovalCardProps,
  ApprovalFooter,
  useApprovalCard,
} from './approval-card-parts'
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

export function ApprovalCard(settings: ApprovalCardProps) {
  const {
    title,
    changes,
    description,
    icon = <PencilMark />,
    risk = 'low',
    style,
  } = settings
  const design = useDesign()
  const styles = useStyles(createStyles)
  const card = useApprovalCard(settings)
  const holdColors = pickHoldColors(risk, design)

  function showChange(change: ApprovalChange, place: number) {
    return (
      <ChangeRow
        change={change}
        changeCount={changes.length}
        color={holdColors.plate}
        key={change.label}
        words={card.words}
        markColor={holdColors.ink}
        place={place}
        progress={card.progress}
        value={card.value}
      />
    )
  }

  return (
    <ApprovalBox card={card} style={[styles.card, style]}>
      <View style={styles.head}>
        <View style={styles.rail}>
          <View style={styles.agent}>{icon}</View>
          {changes.length > 0 && (
            <HoldLine
              changeCount={changes.length}
              color={holdColors.plate}
              place={0}
              progress={card.progress}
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

      <RiskLine risk={risk} words={card.riskLabel} />

      <ApprovalFooter card={card} style={styles.footer}>
        {card.isWaiting && (
          <>
            <Button
              entrance="none"
              label={card.words.decline}
              onPress={card.decline}
              size="lg"
              style={styles.decline}
              variant="outline"
            />
            <HoldButton
              words={card.words}
              onApprove={card.approve}
              progress={card.progress}
              question={card.question}
              risk={risk}
            />
          </>
        )}

        {card.isWaiting == false && (
          <ApprovalAnswer
            buttonsWidth={card.buttonsWidth}
            colors={holdColors}
            timeLabel={card.shownTime}
            value={card.value}
            words={card.answerWords}
          />
        )}
      </ApprovalFooter>
    </ApprovalBox>
  )
}

interface RiskLineProps {
  risk: ApprovalRisk
  words: string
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

const SPACE_BELOW_HEADING = 20
const RISK_BAR_HEIGHTS = [5, 9, 13]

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
