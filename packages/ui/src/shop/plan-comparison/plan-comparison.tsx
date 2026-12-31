import { ScrollView, StyleSheet, View } from 'react-native'

import { Toggle } from '../choices/toggle'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { CheckMark } from '../icons/check-mark'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  type ComparedPlan,
  PlanButton,
  PlanChosenPlate,
  type PlanComparisonProps,
  PlanFoldingRow,
  PlanTable,
  PlanValueRoom,
  usePlanComparison,
} from './plan-comparison-parts'
import type { PlanValue } from './plan-comparison-rules'

export type { ComparedPlan } from './plan-comparison-parts'
export type { PlanFeature, PlanValue } from './plan-comparison-rules'

export function PlanComparison(settings: PlanComparisonProps) {
  const { label, plans, features } = settings
  const styles = useStyles(createStyles)
  const table = usePlanComparison(settings)
  const headHeight = readHeadHeight(plans) * table.textScale
  const rowHeight = ROW_HEIGHT * table.textScale

  return (
    <Entrance preset={settings.entrance} style={[styles.frame, settings.style]}>
      {table.canHideRows && (
        <View style={styles.tools}>
          <Toggle
            entrance="none"
            onPressedChange={table.setIsShort}
            pressed={table.isShort}
            size="sm"
            variant="outline"
          >
            {table.words.onlyDifferences}
          </Toggle>
        </View>
      )}

      <PlanTable
        label={label}
        onLayout={table.measureWidth}
        style={[styles.table, table.isMeasured == false && styles.unmeasured]}
      >
        <View aria-hidden={true} style={{ width: table.featureWidth }}>
          <View style={[styles.corner, { height: headHeight }]}>
            {table.isSwiped &&
              plans.map(function showDot(plan, planIndex) {
                const isInView = table.isPlanInView(planIndex)

                return (
                  <View
                    key={plan.name}
                    style={[styles.dot, isInView && styles.dotInView]}
                  />
                )
              })}
          </View>

          {features.map(function showName(feature) {
            return (
              <PlanFoldingRow
                contentStyle={styles.rowContent}
                height={rowHeight}
                key={feature.name}
                open={table.isRowOpen(feature)}
                style={styles.row}
              >
                <View style={styles.nameRoom}>
                  <Text numberOfLines={2} style={styles.featureName}>
                    {feature.name}
                  </Text>
                </View>
              </PlanFoldingRow>
            )
          })}
        </View>

        <View style={styles.plans}>
          <ScrollView {...table.scroll} style={styles.scroller}>
            <View>
              {table.chosenIndex >= 0 && table.isMeasured && (
                <PlanChosenPlate
                  planIndex={table.chosenIndex}
                  planWidth={table.planWidth}
                  style={styles.chosenPlate}
                />
              )}

              <View style={[styles.heads, { height: headHeight }]}>
                {plans.map(function showHead(plan, planIndex) {
                  function chooseThisPlan() {
                    table.choosePlan(plan.name, planIndex)
                  }

                  return (
                    <PlanHead
                      chosen={plan.name == table.chosenName}
                      key={plan.name}
                      onPress={chooseThisPlan}
                      plan={plan}
                      width={table.planWidth}
                    />
                  )
                })}
              </View>

              {features.map(function showValues(feature) {
                return (
                  <PlanFoldingRow
                    contentStyle={styles.rowContent}
                    height={rowHeight}
                    key={feature.name}
                    open={table.isRowOpen(feature)}
                    style={styles.row}
                  >
                    {plans.map(function showValue(plan, planIndex) {
                      const planValue = feature.values[planIndex] ?? false
                      const writtenValue = table.writeValue(planValue)

                      return (
                        <PlanValueRoom
                          key={plan.name}
                          spokenValue={`${feature.name}, ${plan.name}: ${writtenValue}`}
                          style={[styles.cell, { width: table.planWidth }]}
                        >
                          <PlanMark planValue={planValue} />
                        </PlanValueRoom>
                      )
                    })}
                  </PlanFoldingRow>
                )
              })}
            </View>
          </ScrollView>

          {table.hasPlansBefore && (
            <View style={[styles.edge, styles.startEdge]} />
          )}
          {table.hasMorePlans && <View style={[styles.edge, styles.endEdge]} />}
        </View>
      </PlanTable>
    </Entrance>
  )
}

interface PlanHeadProps {
  plan: ComparedPlan
  chosen: boolean
  width: number
  onPress: () => void
}

function PlanHead({ plan, chosen, width, onPress }: PlanHeadProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <PlanButton
      chosen={chosen}
      plan={plan}
      style={[styles.head, { width }]}
      onPress={onPress}
    >
      <View style={[styles.choice, chosen && styles.chosenChoice]}>
        {chosen && <CheckMark color={design.primaryForeground} />}
      </View>

      <Text numberOfLines={1} style={styles.planName}>
        {plan.name}
      </Text>
      <Text adjustsFontSizeToFit={true} numberOfLines={1} style={styles.price}>
        {plan.price}
      </Text>
      {plan.note != null && (
        <Text numberOfLines={1} style={styles.note}>
          {plan.note}
        </Text>
      )}
    </PlanButton>
  )
}

function PlanMark({ planValue }: { planValue: PlanValue }) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  if (typeof planValue == 'string') {
    return (
      <Text numberOfLines={2} style={styles.words}>
        {planValue}
      </Text>
    )
  }

  if (planValue) {
    return <CheckMark color={design.primaryInk} />
  }

  return <View style={styles.missing} />
}

const HEAD_HEIGHT = 120
const ROW_HEIGHT = 48
const CHOICE_SIDE = 20
const NOTE_HEIGHT = 16

function readHeadHeight(plans: readonly ComparedPlan[]): number {
  const hasNote = plans.some(function isExplained(plan) {
    return plan.note != null
  })

  if (hasNote) {
    return HEAD_HEIGHT
  }

  return HEAD_HEIGHT - NOTE_HEIGHT
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
      gap: 12,
    },
    tools: {
      flexDirection: 'row',
    },
    table: {
      width: '100%',
      flexDirection: 'row',
    },
    unmeasured: {
      opacity: 0,
    },
    plans: {
      flex: 1,
      minWidth: 0,
    },
    corner: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: 5,
      paddingBottom: 19,
    },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: design.switchTrack,
    },
    dotInView: {
      backgroundColor: design.foreground,
    },
    scroller: {
      scrollSnapType: 'x mandatory',
    },
    edge: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: 1,
      backgroundColor: design.border,
      boxShadow: '0 0 8px rgba(0, 0, 0, 0.18)',
      pointerEvents: 'none',
    },
    startEdge: {
      start: 0,
    },
    endEdge: {
      end: 0,
    },
    chosenPlate: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    heads: {
      flexDirection: 'row',
    },
    head: {
      scrollSnapAlign: 'start',
      alignItems: 'center',
      justifyContent: 'flex-end',
      paddingHorizontal: 4,
      paddingBottom: 14,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
    },
    choice: {
      width: CHOICE_SIDE,
      height: CHOICE_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 8,
      borderWidth: 1.5,
      borderColor: design.emptyControl,
      borderRadius: CHOICE_SIDE / 2,
    },
    chosenChoice: {
      borderColor: design.chosenControl,
      backgroundColor: design.primary,
    },
    planName: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: 19,
    },
    price: {
      color: design.foreground,
      fontSize: 20,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.4,
      lineHeight: 26,
    },
    note: {
      color: design.mutedForeground,
      fontSize: 12,
      lineHeight: 16,
    },
    row: {
      overflow: 'hidden',
    },
    rowContent: {
      flexDirection: 'row',
      alignItems: 'center',
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: design.border,
    },
    nameRoom: {
      flex: 1,
      paddingEnd: 8,
    },
    featureName: {
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: 18,
    },
    cell: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 2,
    },
    words: {
      color: design.foreground,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 17,
      textAlign: 'center',
    },
    missing: {
      width: 10,
      height: 1.5,
      borderRadius: 1,
      backgroundColor: design.mutedForeground,
      opacity: 0.6,
    },
  })

  return styles
}

prepareStyles(createStyles)
