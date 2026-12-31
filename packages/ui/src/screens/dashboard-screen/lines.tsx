import { type ReactNode, useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import { Chart } from '../../charts/chart/chart'
import { MetricDrawing } from '../../charts/metric/drawing'
import type { Design } from '../../design/design/design'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { Icon, type IconName } from '../../icons/icon/icon'
import { Entrance } from '../../motion/entrance/entrance'
import { MovingNumber } from '../../motion/moving-number/moving-number'
import { Text } from '../../words-and-labels/text/text'
import { ScreenRowArrow } from '../screen-row'
import {
  type DashboardChange,
  type DashboardChart,
  type DashboardNumber,
  type DashboardPeriod,
  writeSpokenNumber,
} from './parts'

interface ChangeLineProps {
  change: DashboardChange
  isLarge?: boolean
}

// The arrow and the words say it too, so nobody needs to see the red.
export function ChangeLine({ change, isLarge = false }: ChangeLineProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const { line, trend, bad: isBad = false } = change
  let color = design.mutedForeground
  let arrow: IconName | null = null

  if (isBad) {
    color = design.destructiveInk
  }

  if (trend == 'up') {
    arrow = 'arrow-up'
  }

  if (trend == 'down') {
    arrow = 'arrow-down'
  }

  return (
    <View style={styles.change}>
      {arrow != null && (
        <View style={[styles.arrow, isLarge && styles.arrowLarge]}>
          <Icon
            color={color}
            height={14}
            name={arrow}
            strokeWidth={2}
            width={14}
          />
        </View>
      )}
      <Text
        style={[
          styles.changeWords,
          isLarge && styles.changeWordsLarge,
          isBad && styles.changeBad,
        ]}
      >
        {line}
      </Text>
    </View>
  )
}

interface NumberLineProps {
  label: string
  amount: string
  change?: DashboardChange | undefined
  history?: readonly number[] | undefined
  // Set for a line that opens in place.
  open?: boolean | undefined
  onPress?: (() => void) | undefined
}

// One number is one line: its name, how it went lately, and how much.
export function NumberLine({
  label,
  amount,
  change,
  history = [],
  open,
  onPress,
}: NumberLineProps) {
  const styles = useStyles(createStyles)
  // One amount has no way to go.
  const hasHistory = history.length > 1

  const inside = (
    <>
      <View style={styles.words}>
        <Text style={styles.label}>{label}</Text>
        {change != null && <ChangeLine change={change} />}
      </View>

      {hasHistory && open != true && (
        <View aria-hidden={true} style={styles.history}>
          <View style={styles.historyDrawing}>
            <MetricDrawing amounts={history} label="" type="line" />
          </View>
        </View>
      )}

      <MovingNumber numberOfLines={1} style={styles.amount}>
        {amount}
      </MovingNumber>

      {onPress != null && <ScreenRowArrow open={open} />}
    </>
  )

  if (onPress == null) {
    return <View style={styles.line}>{inside}</View>
  }

  function pickLineLook({ pressed }: PressableStateCallbackType) {
    return [styles.line, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={writeSpokenNumber({ label, amount, change })}
      accessibilityRole="button"
      aria-expanded={open}
      style={pickLineLook}
      onPress={onPress}
    >
      {inside}
    </Pressable>
  )
}

interface NumberLinesProps {
  numbers: readonly DashboardNumber[]
}

export function NumberLines({ numbers }: NumberLinesProps) {
  return numbers.map(function showNumber(number) {
    return (
      <NumberLine
        amount={number.amount}
        change={number.change}
        history={number.history}
        key={number.id}
        label={number.label}
        onPress={number.onPress}
      />
    )
  })
}

interface ChartLineProps {
  part: DashboardChart
  periodsLabel: string
}

// A chart that doesn't lead is one line like the numbers. A press opens it.
export function ChartLine({ part, periodsLabel }: ChartLineProps) {
  const styles = useStyles(createStyles)
  const [isOpen, setIsOpen] = useState(false)
  const { period, choosePeriod } = usePeriod(part.periods)

  if (period == null) {
    return null
  }

  const [firstSeries] = period.series
  const history = firstSeries?.readings.map(function readAmount({ amount }) {
    return amount
  })

  return (
    <View>
      <NumberLine
        amount={period.amount}
        change={period.change}
        history={history}
        label={period.title ?? part.title}
        open={isOpen}
        onPress={function openOrClose() {
          setIsOpen(isOpen == false)
        }}
      />

      {isOpen && (
        <Entrance preset="fade" style={styles.opened}>
          <PeriodChart
            part={part}
            period={period}
            periodsLabel={periodsLabel}
            onChoose={choosePeriod}
          />
        </Entrance>
      )}
    </View>
  )
}

export function usePeriod(periods: readonly DashboardPeriod[]) {
  const [chosenId, setChosenId] = useState<string | null>(null)

  const chosenPeriod = periods.find(function isChosen({ id }) {
    return id == chosenId
  })

  return { period: chosenPeriod ?? periods[0], choosePeriod: setChosenId }
}

interface PeriodChartProps {
  part: DashboardChart
  period: DashboardPeriod
  periodsLabel: string
  onChoose: (periodId: string) => void
}

export function PeriodChart({
  part,
  period,
  periodsLabel,
  onChoose,
}: PeriodChartProps) {
  const styles = useStyles(createStyles)
  const { periods, type = 'area', formatValue = String } = part
  const { formatTick = formatValue } = part

  return (
    <View style={styles.chartAndPeriods}>
      <Chart
        entrance="none"
        formatTick={formatTick}
        formatValue={formatValue}
        series={period.series}
        style={styles.chart}
        type={type}
      />

      {periods.length > 1 && (
        <View
          accessibilityLabel={periodsLabel}
          role="radiogroup"
          style={styles.periods}
        >
          {periods.map(function showPeriod({ id, label }) {
            return (
              <PeriodButton
                isChosen={id == period.id}
                key={id}
                label={label}
                onPress={function chooseThisPeriod() {
                  onChoose(id)
                }}
              />
            )
          })}
        </View>
      )}
    </View>
  )
}

interface PeriodButtonProps {
  label: string
  isChosen: boolean
  onPress: () => void
}

function PeriodButton({ label, isChosen, onPress }: PeriodButtonProps) {
  const styles = useStyles(createStyles)

  function pickPeriodLook({ pressed }: PressableStateCallbackType) {
    return [styles.period, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="radio"
      aria-checked={isChosen}
      style={pickPeriodLook}
      onPress={onPress}
    >
      <View style={[styles.periodPlate, isChosen && styles.periodPlateChosen]}>
        <Text
          style={[styles.periodWords, isChosen && styles.periodWordsChosen]}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  )
}

interface PartHeadingProps {
  children: ReactNode
}

export function PartHeading({ children }: PartHeadingProps) {
  const styles = useStyles(createStyles)

  return (
    <Text accessibilityRole="header" style={styles.heading}>
      {children}
    </Text>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    heading: {
      marginBottom: 6,
      color: design.mutedForeground,
      fontSize: 14,
      fontWeight: '500',
      lineHeight: 20,
    },
    line: {
      minHeight: 64,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      paddingVertical: 10,
      borderTopWidth: 1,
      borderColor: design.border,
    },
    pressed: {
      opacity: 0.55,
    },
    words: {
      flex: 1,
      gap: 2,
    },
    label: {
      color: design.foreground,
      fontSize: 16,
      lineHeight: 22,
    },
    // Smaller than on a card, so the words beside it keep their room.
    history: {
      width: 64,
      height: 27,
      alignItems: 'center',
      justifyContent: 'center',
      opacity: 0.6,
    },
    historyDrawing: {
      transform: [{ scale: 0.667 }],
    },
    amount: {
      color: design.foreground,
      fontSize: 18,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.3,
      lineHeight: 24,
    },
    change: {
      flexDirection: 'row',
      gap: 4,
    },
    // Stays at the first line when the words need two.
    arrow: {
      height: 19,
      flexShrink: 0,
      justifyContent: 'center',
    },
    arrowLarge: {
      height: 23,
    },
    changeWords: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 19,
    },
    changeWordsLarge: {
      fontSize: 16,
      lineHeight: 23,
    },
    changeBad: {
      color: design.destructiveInk,
    },
    opened: {
      paddingTop: 8,
      paddingBottom: 20,
    },
    chartAndPeriods: {
      gap: 8,
    },
    chart: {
      width: '100%',
    },
    periods: {
      flexDirection: 'row',
      justifyContent: 'center',
    },
    period: {
      minWidth: TOUCH_SIDE,
      height: TOUCH_SIDE,
      justifyContent: 'center',
    },
    periodPlate: {
      height: 32,
      justifyContent: 'center',
      paddingHorizontal: 16,
      borderRadius: 16,
    },
    periodPlateChosen: {
      backgroundColor: design.secondary,
    },
    periodWords: {
      color: design.mutedForeground,
      fontSize: 14,
      fontWeight: '500',
      lineHeight: 20,
      textAlign: 'center',
    },
    periodWordsChosen: {
      color: design.secondaryForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)
