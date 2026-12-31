import type { ReactNode } from 'react'
import type { StyleProp, TextStyle, ViewStyle } from 'react-native'

import { useDesign } from '../../design/touchmade'
import { ArrowDownIcon } from '../../icons/single/arrow-down-glyph'
import { ArrowUpIcon } from '../../icons/single/arrow-up-glyph'
import { CrossFade } from '../../motion/cross-fade'
import type { EntrancePreset } from '../../motion/entrance/entrance'
import type { NumberEffect } from '../../motion/moving-number/moving-number'
import { DropdownMenuItem } from '../../overlays/dropdown-menu/dropdown-menu'
import { type MetricChartType, MetricDrawing } from './drawing'

export type MetricTrend = 'positive' | 'negative'

export interface MetricChange {
  amount: string
  comparison: string
  trend: MetricTrend
}

export interface MetricLine {
  amounts: readonly number[]
  label: string
}

export interface MetricMenuAction {
  id: string
  label: string
}

export interface MetricMenu {
  actions: readonly MetricMenuAction[]
  overflowLabel: string
  onActionPress?: (actionId: string) => void
}

export interface MetricProps {
  change?: MetricChange | null
  figure: string
  label: string
  line?: MetricLine | null
  chartType?: MetricChartType
  mark?: string | null
  menu?: MetricMenu | null
  numberEffect?: NumberEffect
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function MetricMenuItems({ menu }: { menu: MetricMenu }) {
  const onActionPress = menu.onActionPress

  return menu.actions.map(function showMenuAction(action) {
    function pressAction() {
      if (onActionPress != null) {
        onActionPress(action.id)
      }
    }

    return (
      <DropdownMenuItem key={action.id} onPress={pressAction}>
        {action.label}
      </DropdownMenuItem>
    )
  })
}

// A new change fades in over the one before it.
export function MetricChangeFade({
  change,
  children,
}: {
  change: MetricChange
  children: ReactNode
}) {
  return (
    <CrossFade name={`${change.trend} ${change.amount} ${change.comparison}`}>
      {children}
    </CrossFade>
  )
}

export function MetricTrendMark({
  trend,
  size,
}: {
  trend: MetricTrend
  size: number
}) {
  const design = useDesign()

  if (trend == 'positive') {
    return <ArrowUpIcon width={size} />
  }

  return <ArrowDownIcon color={design.destructiveInk} width={size} />
}

export function pickChangeLook(
  trend: MetricTrend,
  looks: { positive: TextStyle; negative: TextStyle },
): TextStyle {
  switch (trend) {
    case 'positive':
      return looks.positive

    case 'negative':
      return looks.negative
  }
}

export function MetricLineDrawing({
  line,
  type,
}: {
  line: MetricLine | null | undefined
  type: MetricChartType
}) {
  if (line == null || line.amounts.length == 0) {
    return null
  }

  return <MetricDrawing amounts={line.amounts} label={line.label} type={type} />
}
