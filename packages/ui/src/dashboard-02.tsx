import type { ReactElement } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { ChartLine, type ChartSeries } from './chart'
import { Entrance, type EntrancePreset } from './entrance'
import { HeaderNavigation } from './header-navigation'
import { Metric } from './metric'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './table'
import { theme } from './theme'

const cellMinWidth = 120
const figureMinWidth = 200
const hairlineWidth = 1

const looks = StyleSheet.create({
  page: {
    width: '100%',
    alignSelf: 'stretch',
    gap: theme.dialogGap,
    backgroundColor: theme.background,
  },
  board: {
    width: '100%',
    paddingHorizontal: theme.dialogPadding,
    paddingBottom: theme.dialogPadding,
  },
  stack: {
    width: '100%',
    gap: theme.dialogGap,
  },
  metrics: {
    width: '100%',
    gap: theme.actionGap,
  },
  people: {
    width: '100%',
    gap: theme.actionGap,
  },
  person: {
    width: '100%',
    gap: theme.captionGap,
    padding: theme.actionGap,
    borderWidth: hairlineWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.card,
  },
  personTitle: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: '600',
  },
  personDetail: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  personName: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  figure: {
    alignSelf: 'flex-start',
    minWidth: figureMinWidth,
    gap: theme.captionGap,
    padding: theme.dialogPadding,
    borderWidth: hairlineWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.secondary,
  },
  figureLabel: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  figureAmount: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
  },
  cell: {
    minWidth: cellMinWidth,
  },
})

export type HeaderDashboardKind =
  | 'metricChart'
  | 'chart'
  | 'table'
  | 'metricList'
  | 'metric'
  | 'metricTable'
  | 'metricFigure'
  | 'profile'

interface HeaderDashboardLink {
  name: string
  sublinks: readonly string[]
}

interface HeaderDashboardChange {
  amount: string
  comparison: string
  trend: 'positive' | 'negative'
}

interface HeaderDashboardSpark {
  amounts: readonly number[]
  label: string
}

export interface HeaderDashboardMetric {
  id: string
  change: HeaderDashboardChange | null
  figure: string
  label: string
  line: HeaderDashboardSpark | null
  mark: string | null
}

export interface HeaderDashboardPerson {
  id: string
  name: string
  detail: string
}

export interface HeaderDashboardFigure {
  amount: string
  label: string
}

interface HeaderDashboardCell {
  id: string
  label: string
}

interface HeaderDashboardLine {
  id: string
  cells: readonly HeaderDashboardCell[]
}

export interface HeaderDashboardTable {
  caption: string
  heads: readonly string[]
  lines: readonly HeaderDashboardLine[]
}

interface HeaderDashboardProps {
  closeMenuLabel: string
  currentCaption: string
  figure: HeaderDashboardFigure | null
  kind: HeaderDashboardKind
  links: readonly HeaderDashboardLink[]
  menuLabel: string
  metrics: readonly HeaderDashboardMetric[]
  people: readonly HeaderDashboardPerson[]
  personName: string | null
  primaryAction: string
  productName: string
  secondaryAction: string
  series: readonly ChartSeries[]
  table: HeaderDashboardTable | null
  entrance?: EntrancePreset
}

function showMetric(metric: HeaderDashboardMetric) {
  return (
    <Metric
      key={metric.id}
      change={metric.change}
      figure={metric.figure}
      label={metric.label}
      line={metric.line}
      mark={metric.mark}
      menu={null}
    />
  )
}

function showMetrics(metrics: readonly HeaderDashboardMetric[]) {
  const isThereNoMetric = metrics.length == 0

  if (isThereNoMetric) {
    return null
  }

  return <View style={looks.metrics}>{metrics.map(showMetric)}</View>
}

function showChart(series: readonly ChartSeries[]) {
  const isThereNoSeries = series.length == 0

  if (isThereNoSeries) {
    return null
  }

  return <ChartLine series={series} />
}

function showPerson(person: HeaderDashboardPerson) {
  return (
    <View key={person.id} style={looks.person}>
      <Text style={looks.personTitle}>{person.name}</Text>
      <Text style={looks.personDetail}>{person.detail}</Text>
    </View>
  )
}

function showPeople(people: readonly HeaderDashboardPerson[]) {
  const isThereNoPerson = people.length == 0

  if (isThereNoPerson) {
    return null
  }

  return <View style={looks.people}>{people.map(showPerson)}</View>
}

function showPersonName(personName: string | null) {
  const isNameMissing = personName == null

  if (isNameMissing) {
    return null
  }

  return (
    <Text accessibilityRole="header" style={looks.personName}>
      {personName}
    </Text>
  )
}

function showFigure(figure: HeaderDashboardFigure | null) {
  const isFigureMissing = figure == null

  if (isFigureMissing) {
    return null
  }

  return (
    <View style={looks.figure}>
      <Text style={looks.figureLabel}>{figure.label}</Text>
      <Text style={looks.figureAmount}>{figure.amount}</Text>
    </View>
  )
}

function showHead(label: string) {
  return (
    <TableHead key={label} style={looks.cell}>
      {label}
    </TableHead>
  )
}

function showCell(cell: HeaderDashboardCell) {
  return (
    <TableCell key={cell.id} style={looks.cell}>
      {cell.label}
    </TableCell>
  )
}

function showLine(line: HeaderDashboardLine) {
  const cells = line.cells.map(showCell)

  return <TableRow key={line.id}>{cells}</TableRow>
}

function showTable(table: HeaderDashboardTable | null) {
  const isTableMissing = table == null

  if (isTableMissing) {
    return null
  }

  const heads = table.heads.map(showHead)
  const lines = table.lines.map(showLine)

  return (
    <Table>
      <TableCaption>{table.caption}</TableCaption>

      <TableHeader>
        <TableRow>{heads}</TableRow>
      </TableHeader>

      <TableBody>{lines}</TableBody>
    </Table>
  )
}

function showBoard(board: HeaderDashboardProps): ReactElement | null {
  switch (board.kind) {
    case 'metricChart': {
      const metrics = showMetrics(board.metrics)
      const chart = showChart(board.series)

      return (
        <View style={looks.stack}>
          {metrics}
          {chart}
        </View>
      )
    }

    case 'chart':
      return showChart(board.series)

    case 'table':
      return showTable(board.table)

    case 'metricList': {
      const metrics = showMetrics(board.metrics)
      const people = showPeople(board.people)

      return (
        <View style={looks.stack}>
          {metrics}
          {people}
        </View>
      )
    }

    case 'metric':
      return showMetrics(board.metrics)

    case 'metricTable': {
      const metrics = showMetrics(board.metrics)
      const table = showTable(board.table)

      return (
        <View style={looks.stack}>
          {metrics}
          {table}
        </View>
      )
    }

    case 'metricFigure': {
      const metrics = showMetrics(board.metrics)
      const figure = showFigure(board.figure)

      return (
        <View style={looks.stack}>
          {metrics}
          {figure}
        </View>
      )
    }

    case 'profile': {
      const personName = showPersonName(board.personName)
      const metrics = showMetrics(board.metrics)

      return (
        <View style={looks.stack}>
          {personName}
          {metrics}
        </View>
      )
    }
  }
}

export function HeaderDashboard(board: HeaderDashboardProps) {
  const entrance = board.entrance ?? 'rise'
  const shownBoard = showBoard(board)

  return (
    <Entrance preset={entrance} style={looks.page}>
      <View style={looks.page}>
        <HeaderNavigation
          closeMenuLabel={board.closeMenuLabel}
          currentCaption={board.currentCaption}
          links={board.links}
          menuLabel={board.menuLabel}
          primaryAction={board.primaryAction}
          productName={board.productName}
          secondaryAction={board.secondaryAction}
          tier="simple"
        />

        <View style={looks.board}>{shownBoard}</View>
      </View>
    </Entrance>
  )
}
