import { type ReactElement, type ReactNode, useState } from 'react'
import {
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { ChartLine, type ChartSeries } from './chart'
import { Entrance, type EntrancePreset } from './entrance'
import { Metric } from './metric'
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from './sidebar'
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

type DashboardPanel =
  | 'metricChart'
  | 'chart'
  | 'table'
  | 'metricList'
  | 'metric'
  | 'metricTable'
  | 'metricPlate'
  | 'profile'

type DashboardFlow = 'stack' | 'lead' | 'side' | 'sideLead'

type DashboardPlateKind = 'card' | 'band' | 'tall' | 'split' | 'stamp'

interface DashboardPage {
  name: string
}

interface DashboardChange {
  amount: string
  comparison: string
  trend: 'positive' | 'negative'
}

interface DashboardSpark {
  amounts: readonly number[]
  label: string
}

export interface DashboardMetric {
  change: DashboardChange | null
  figure: string
  label: string
  line: DashboardSpark | null
  mark: string | null
}

export interface DashboardListLine {
  id: string
  name: string
  note: string
}

export interface DashboardTableLine {
  id: string
  leading: string
  trailing: string
}

export interface DashboardProps {
  chartSeries: readonly ChartSeries[]
  flow: DashboardFlow
  listLines: readonly DashboardListLine[]
  metric: DashboardMetric | null
  pages: readonly DashboardPage[]
  panel: DashboardPanel
  personName: string | null
  plateKind: DashboardPlateKind | null
  plateLabel: string | null
  plateNote: string | null
  productName: string
  tableCaption: string | null
  tableHeadingLeading: string | null
  tableHeadingTrailing: string | null
  tableLines: readonly DashboardTableLine[]
  titleCaption: string
  entrance?: EntrancePreset
}

interface DashboardPageButtonProps {
  isChosen: boolean
  name: string
  onPick: (pageName: string) => void
}

interface DashboardMetricCardProps {
  flow: DashboardFlow
  metric: DashboardMetric
}

interface DashboardPairProps {
  children: ReactNode
  flow: DashboardFlow
}

interface DashboardPlateProps {
  kind: DashboardPlateKind
  label: string
  note: string | null
}

interface DashboardTableFields {
  caption: string | null
  headingLeading: string
  headingTrailing: string
  lines: readonly DashboardTableLine[]
}

interface DashboardTableBlockProps {
  tableFields: DashboardTableFields
}

interface DashboardTableCaptionProps {
  caption: string | null
}

interface DashboardPanelViewProps {
  dashboard: DashboardProps
}

function showPlateNote(note: string | null) {
  const isNoteMissing = note == null

  if (isNoteMissing) {
    return null
  }

  return <Text style={looks.plateNote}>{note}</Text>
}

function showListLine(line: DashboardListLine) {
  return (
    <View key={line.id} style={looks.listLine}>
      <Text style={looks.listName}>{line.name}</Text>
      <Text style={looks.listNote}>{line.note}</Text>
    </View>
  )
}

function showTableLine(line: DashboardTableLine) {
  return (
    <TableRow key={line.id}>
      <TableCell style={looks.tableCell}>{line.leading}</TableCell>
      <TableCell style={looks.tableCell}>{line.trailing}</TableCell>
    </TableRow>
  )
}

function DashboardPageButton({
  isChosen,
  name,
  onPick,
}: DashboardPageButtonProps) {
  function pickThisPage() {
    onPick(name)
  }

  return (
    <SidebarMenuItem>
      <SidebarMenuButton isActive={isChosen} onPress={pickThisPage}>
        {name}
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

function DashboardMetricCard({ flow, metric }: DashboardMetricCardProps) {
  const metricLook = pickMetricLook(flow)

  return (
    <Metric
      change={metric.change}
      figure={metric.figure}
      label={metric.label}
      line={metric.line}
      mark={metric.mark}
      menu={null}
      style={metricLook}
    />
  )
}

function DashboardPair({ children, flow }: DashboardPairProps) {
  const flowLook = pickFlowLook(flow)

  return <View style={flowLook}>{children}</View>
}

function DashboardPlate({ kind, label, note }: DashboardPlateProps) {
  const plateLook = pickPlateLook(kind)
  const noteLine = showPlateNote(note)

  return (
    <View style={plateLook}>
      <Text style={looks.plateLabel}>{label}</Text>
      {noteLine}
    </View>
  )
}

function DashboardTableCaption({ caption }: DashboardTableCaptionProps) {
  const isCaptionMissing = caption == null

  if (isCaptionMissing) {
    return null
  }

  return <TableCaption>{caption}</TableCaption>
}

function DashboardTableBlock({ tableFields }: DashboardTableBlockProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead style={looks.tableCell}>
            {tableFields.headingLeading}
          </TableHead>
          <TableHead style={looks.tableCell}>
            {tableFields.headingTrailing}
          </TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>{tableFields.lines.map(showTableLine)}</TableBody>

      <DashboardTableCaption caption={tableFields.caption} />
    </Table>
  )
}

function DashboardPanelView({
  dashboard,
}: DashboardPanelViewProps): ReactElement {
  switch (dashboard.panel) {
    case 'metricChart': {
      const metric = readMetric(dashboard.metric)

      return (
        <DashboardPair flow={dashboard.flow}>
          <DashboardMetricCard flow={dashboard.flow} metric={metric} />
          <ChartLine series={dashboard.chartSeries} />
        </DashboardPair>
      )
    }

    case 'chart':
      return <ChartLine series={dashboard.chartSeries} />

    case 'table': {
      const tableFields = readTableFields(dashboard)

      return <DashboardTableBlock tableFields={tableFields} />
    }

    case 'metricList': {
      const metric = readMetric(dashboard.metric)

      return (
        <DashboardPair flow={dashboard.flow}>
          <DashboardMetricCard flow={dashboard.flow} metric={metric} />
          <View style={looks.list}>
            {dashboard.listLines.map(showListLine)}
          </View>
        </DashboardPair>
      )
    }

    case 'metric': {
      const metric = readMetric(dashboard.metric)

      return <DashboardMetricCard flow="stack" metric={metric} />
    }

    case 'metricTable': {
      const metric = readMetric(dashboard.metric)
      const tableFields = readTableFields(dashboard)

      return (
        <DashboardPair flow={dashboard.flow}>
          <DashboardMetricCard flow={dashboard.flow} metric={metric} />
          <DashboardTableBlock tableFields={tableFields} />
        </DashboardPair>
      )
    }

    case 'metricPlate': {
      const metric = readMetric(dashboard.metric)
      const plateKind = readPlateKind(dashboard.plateKind)
      const plateLabel = readRequiredLabel(dashboard.plateLabel)

      return (
        <DashboardPair flow={dashboard.flow}>
          <DashboardMetricCard flow={dashboard.flow} metric={metric} />
          <DashboardPlate
            kind={plateKind}
            label={plateLabel}
            note={dashboard.plateNote}
          />
        </DashboardPair>
      )
    }

    case 'profile': {
      const metric = readMetric(dashboard.metric)
      const personName = readRequiredLabel(dashboard.personName)

      return (
        <View style={looks.stack}>
          <Text style={looks.personName}>{personName}</Text>
          <DashboardMetricCard flow="stack" metric={metric} />
        </View>
      )
    }
  }
}

export function Dashboard(dashboard: DashboardProps) {
  const entrance = dashboard.entrance ?? 'rise'
  const openingPage = readOpeningPage(dashboard.pages)
  const [chosenPage, setChosenPage] = useState(openingPage)

  function pickPage(pageName: string) {
    setChosenPage(pageName)
  }

  function showPage(page: DashboardPage) {
    const isChosen = page.name == chosenPage

    return (
      <DashboardPageButton
        isChosen={isChosen}
        key={page.name}
        name={page.name}
        onPick={pickPage}
      />
    )
  }

  return (
    <Entrance preset={entrance} style={looks.frame}>
      <SidebarProvider style={looks.frame}>
        <Sidebar>
          <SidebarHeader>
            <Text style={looks.productName}>{dashboard.productName}</Text>
          </SidebarHeader>

          <SidebarContent>
            <SidebarMenu>{dashboard.pages.map(showPage)}</SidebarMenu>
          </SidebarContent>
        </Sidebar>

        <SidebarInset style={looks.inset}>
          <SidebarTrigger />

          <Text
            accessibilityLabel={dashboard.titleCaption}
            accessibilityLiveRegion="polite"
            accessibilityRole="header"
            style={looks.pageTitle}
          >
            {chosenPage}
          </Text>

          <DashboardPanelView dashboard={dashboard} />
        </SidebarInset>
      </SidebarProvider>
    </Entrance>
  )
}

const STRONG_WEIGHT = '600' as const

const frameMinHeight = 520
const hairline = 1
const metricBesideWidth = 280
const listMaxWidth = 360
const tableCellMinWidth = 128
const cardPlateWidth = 220
const cardPlateHeight = 128
const bandPlateHeight = 72
const tallPlateWidth = 148
const tallPlateHeight = 188
const stampPlateSide = 96

const looks = StyleSheet.create({
  frame: {
    alignSelf: 'stretch',
    minHeight: frameMinHeight,
    width: '100%',
  },
  inset: {
    gap: theme.dialogGap,
    padding: theme.dialogPadding,
  },
  productName: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: STRONG_WEIGHT,
  },
  pageTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: STRONG_WEIGHT,
  },
  personName: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: STRONG_WEIGHT,
  },
  stack: {
    alignItems: 'stretch',
    alignSelf: 'stretch',
    flexDirection: 'column',
    gap: theme.dialogGap,
  },
  lead: {
    alignItems: 'stretch',
    alignSelf: 'stretch',
    flexDirection: 'column-reverse',
    gap: theme.dialogGap,
  },
  side: {
    alignItems: 'flex-start',
    alignSelf: 'stretch',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.dialogGap,
  },
  sideLead: {
    alignItems: 'flex-start',
    alignSelf: 'stretch',
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: theme.dialogGap,
  },
  metricFill: {
    alignSelf: 'stretch',
  },
  metricBeside: {
    maxWidth: metricBesideWidth,
    width: metricBesideWidth,
  },
  list: {
    alignSelf: 'stretch',
    gap: theme.captionGap,
    maxWidth: listMaxWidth,
  },
  listLine: {
    borderBottomColor: theme.border,
    borderBottomWidth: hairline,
    gap: theme.captionGap,
    paddingVertical: theme.actionGap,
  },
  listName: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: '500',
  },
  listNote: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  tableCell: {
    minWidth: tableCellMinWidth,
  },
  plate: {
    backgroundColor: theme.card,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    borderWidth: hairline,
    gap: theme.captionGap,
    justifyContent: 'center',
    padding: theme.dialogPadding,
  },
  plateCard: {
    minHeight: cardPlateHeight,
    width: cardPlateWidth,
  },
  plateBand: {
    alignSelf: 'stretch',
    backgroundColor: theme.secondary,
    minHeight: bandPlateHeight,
  },
  plateTall: {
    minHeight: tallPlateHeight,
    width: tallPlateWidth,
  },
  plateSplit: {
    backgroundColor: theme.secondary,
    minHeight: cardPlateHeight,
    width: cardPlateWidth,
  },
  plateStamp: {
    alignItems: 'center',
    height: stampPlateSide,
    justifyContent: 'center',
    width: stampPlateSide,
  },
  plateLabel: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: STRONG_WEIGHT,
  },
  plateNote: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

function readOpeningPage(pages: readonly DashboardPage[]): string {
  const openingPage = pages[0]

  const isOpeningMissing = openingPage == null

  if (isOpeningMissing) {
    throw new Error('Dashboard needs a sidebar page')
  }

  return openingPage.name
}

function readRequiredLabel(label: string | null): string {
  const isLabelMissing = label == null

  if (isLabelMissing) {
    throw new Error('Dashboard is missing a label')
  }

  return label
}

function readMetric(metric: DashboardMetric | null): DashboardMetric {
  const isMetricMissing = metric == null

  if (isMetricMissing) {
    throw new Error('Dashboard is missing a metric')
  }

  return metric
}

function readPlateKind(kind: DashboardPlateKind | null): DashboardPlateKind {
  const isKindMissing = kind == null

  if (isKindMissing) {
    throw new Error('Dashboard is missing a plate')
  }

  return kind
}

function readTableFields(dashboard: DashboardProps): DashboardTableFields {
  const headingLeading = readRequiredLabel(dashboard.tableHeadingLeading)
  const headingTrailing = readRequiredLabel(dashboard.tableHeadingTrailing)

  return {
    caption: dashboard.tableCaption,
    headingLeading,
    headingTrailing,
    lines: dashboard.tableLines,
  }
}

function pickFlowLook(flow: DashboardFlow): StyleProp<ViewStyle> {
  switch (flow) {
    case 'stack':
      return looks.stack

    case 'lead':
      return looks.lead

    case 'side':
      return looks.side

    case 'sideLead':
      return looks.sideLead
  }
}

function pickMetricLook(flow: DashboardFlow): StyleProp<ViewStyle> {
  switch (flow) {
    case 'stack':
      return looks.metricFill

    case 'lead':
      return looks.metricFill

    case 'side':
      return looks.metricBeside

    case 'sideLead':
      return looks.metricBeside
  }
}

function pickPlateLook(kind: DashboardPlateKind): StyleProp<ViewStyle> {
  switch (kind) {
    case 'card':
      return [looks.plate, looks.plateCard]

    case 'band':
      return [looks.plate, looks.plateBand]

    case 'tall':
      return [looks.plate, looks.plateTall]

    case 'split':
      return [looks.plate, looks.plateSplit]

    case 'stamp':
      return [looks.plate, looks.plateStamp]
  }
}
