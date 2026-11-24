import type { ChartSeries } from 'base-native/chart'
import {
  Dashboard,
  type DashboardListLine,
  type DashboardMetric,
  type DashboardProps,
  type DashboardTableLine,
} from 'base-native/dashboard-01'

import copy from '@/copy/dashboard-01.json'

type DashboardLayout = Omit<
  DashboardProps,
  'pages' | 'productName' | 'titleCaption'
>

const noSeries: readonly ChartSeries[] = []
const noListLines: readonly DashboardListLine[] = []
const noTableLines: readonly DashboardTableLine[] = []

const sidebarPages = [
  { name: copy.homePage },
  { name: copy.reportsPage },
  { name: copy.ordersPage },
  { name: copy.peoplePage },
]

const visitsChart = {
  name: copy.visitsSeries,
  readings: copy.visitReadings,
} satisfies ChartSeries

const signupsChart = {
  name: copy.signupsSeries,
  readings: copy.signupReadings,
} satisfies ChartSeries

const ordersChart = {
  name: copy.ordersSeries,
  readings: copy.orderReadings,
} satisfies ChartSeries

const visitCharts = [visitsChart]
const websiteCharts = [visitsChart, signupsChart]
const orderCharts = [ordersChart]

const memberLines = copy.memberLines satisfies readonly DashboardListLine[]
const noteLines = copy.noteLines satisfies readonly DashboardListLine[]
const shopLines = copy.shopLines satisfies readonly DashboardTableLine[]
const salesLines = copy.salesLines satisfies readonly DashboardTableLine[]

const visitsMetric = {
  change: {
    amount: copy.visitsChange,
    comparison: copy.visitsComparison,
    trend: 'positive' as const,
  },
  figure: copy.visitsFigure,
  label: copy.visitsLabel,
  line: null,
  mark: null,
} satisfies DashboardMetric

const signupsMetric = {
  change: {
    amount: copy.signupsChange,
    comparison: copy.signupsComparison,
    trend: 'positive' as const,
  },
  figure: copy.signupsFigure,
  label: copy.signupsLabel,
  line: null,
  mark: null,
} satisfies DashboardMetric

const ordersMetric = {
  change: {
    amount: copy.ordersChange,
    comparison: copy.ordersComparison,
    trend: 'positive' as const,
  },
  figure: copy.ordersFigure,
  label: copy.ordersLabel,
  line: null,
  mark: null,
} satisfies DashboardMetric

const membersMetric = {
  change: {
    amount: copy.membersChange,
    comparison: copy.membersComparison,
    trend: 'positive' as const,
  },
  figure: copy.membersFigure,
  label: copy.membersLabel,
  line: null,
  mark: copy.membersMark,
} satisfies DashboardMetric

const notesMetric = {
  change: null,
  figure: copy.notesFigure,
  label: copy.notesLabel,
  line: null,
  mark: null,
} satisfies DashboardMetric

const shiftMetric = {
  change: null,
  figure: copy.shiftFigure,
  label: copy.shiftLabel,
  line: null,
  mark: copy.shiftMark,
} satisfies DashboardMetric

const billsMetric = {
  change: {
    amount: copy.billsChange,
    comparison: copy.billsComparison,
    trend: 'negative' as const,
  },
  figure: copy.billsFigure,
  label: copy.billsLabel,
  line: null,
  mark: null,
} satisfies DashboardMetric

const soldMetric = {
  change: {
    amount: copy.soldChange,
    comparison: copy.soldComparison,
    trend: 'positive' as const,
  },
  figure: copy.soldFigure,
  label: copy.soldLabel,
  line: null,
  mark: null,
} satisfies DashboardMetric

const averageMetric = {
  change: null,
  figure: copy.averageFigure,
  label: copy.averageLabel,
  line: null,
  mark: null,
} satisfies DashboardMetric

const cashMetric = {
  change: null,
  figure: copy.cashFigure,
  label: copy.cashLabel,
  line: null,
  mark: null,
} satisfies DashboardMetric

const checkingMetric = {
  change: null,
  figure: copy.checkingFigure,
  label: copy.checkingLabel,
  line: null,
  mark: null,
} satisfies DashboardMetric

const spendMetric = {
  change: null,
  figure: copy.spendFigure,
  label: copy.spendLabel,
  line: null,
  mark: null,
} satisfies DashboardMetric

const drawerMetric = {
  change: null,
  figure: copy.drawerFigure,
  label: copy.drawerLabel,
  line: null,
  mark: null,
} satisfies DashboardMetric

const payoutMetric = {
  change: null,
  figure: copy.payoutFigure,
  label: copy.payoutLabel,
  line: null,
  mark: null,
} satisfies DashboardMetric

const overviewMetric = {
  change: null,
  figure: copy.overviewFigure,
  label: copy.overviewLabel,
  line: {
    amounts: copy.weekCounts,
    label: copy.overviewLineLabel,
  },
  mark: null,
} satisfies DashboardMetric

const profileMetric = {
  change: null,
  figure: copy.profileFigure,
  label: copy.profileLabel,
  line: null,
  mark: null,
} satisfies DashboardMetric

const plainParts = {
  chartSeries: noSeries,
  listLines: noListLines,
  metric: null,
  personName: null,
  plateKind: null,
  plateLabel: null,
  plateNote: null,
  tableCaption: null,
  tableHeadingLeading: null,
  tableHeadingTrailing: null,
  tableLines: noTableLines,
}

function openDashboard(layout: DashboardLayout) {
  return (
    <Dashboard
      chartSeries={layout.chartSeries}
      flow={layout.flow}
      listLines={layout.listLines}
      metric={layout.metric}
      pages={sidebarPages}
      panel={layout.panel}
      personName={layout.personName}
      plateKind={layout.plateKind}
      plateLabel={layout.plateLabel}
      plateNote={layout.plateNote}
      productName={copy.productName}
      tableCaption={layout.tableCaption}
      tableHeadingLeading={layout.tableHeadingLeading}
      tableHeadingTrailing={layout.tableHeadingTrailing}
      tableLines={layout.tableLines}
      titleCaption={copy.titleCaption}
    />
  )
}

export function AnalyticsDashboard() {
  return openDashboard({
    ...plainParts,
    chartSeries: visitCharts,
    flow: 'stack',
    metric: visitsMetric,
    panel: 'metricChart',
  })
}

export function AnalyticsTwoDashboard() {
  return openDashboard({
    ...plainParts,
    chartSeries: [signupsChart],
    flow: 'lead',
    metric: signupsMetric,
    panel: 'metricChart',
  })
}

export function AnalyticsThreeDashboard() {
  return openDashboard({
    ...plainParts,
    chartSeries: websiteCharts,
    flow: 'side',
    metric: visitsMetric,
    panel: 'metricChart',
  })
}

export function AnalyticsFourDashboard() {
  return openDashboard({
    ...plainParts,
    chartSeries: orderCharts,
    flow: 'sideLead',
    metric: ordersMetric,
    panel: 'metricChart',
  })
}

export function TrafficDashboard() {
  return openDashboard({
    ...plainParts,
    chartSeries: visitCharts,
    flow: 'stack',
    panel: 'chart',
  })
}

export function ShopDashboard() {
  return openDashboard({
    ...plainParts,
    flow: 'stack',
    panel: 'table',
    tableCaption: copy.shopCaption,
    tableHeadingLeading: copy.orderHeading,
    tableHeadingTrailing: copy.statusHeading,
    tableLines: shopLines,
  })
}

export function CustomerDashboard() {
  return openDashboard({
    ...plainParts,
    flow: 'stack',
    listLines: memberLines,
    metric: membersMetric,
    panel: 'metricList',
  })
}

export function CustomerTwoDashboard() {
  return openDashboard({
    ...plainParts,
    flow: 'side',
    listLines: noteLines,
    metric: notesMetric,
    panel: 'metricList',
  })
}

export function OrganizationDashboard() {
  return openDashboard({
    ...plainParts,
    flow: 'stack',
    metric: shiftMetric,
    panel: 'metric',
  })
}

export function VendorDashboard() {
  return openDashboard({
    ...plainParts,
    flow: 'stack',
    metric: billsMetric,
    panel: 'metric',
  })
}

export function SalesDashboard() {
  return openDashboard({
    ...plainParts,
    flow: 'stack',
    metric: soldMetric,
    panel: 'metricTable',
    tableCaption: copy.salesCaption,
    tableHeadingLeading: copy.saleHeading,
    tableHeadingTrailing: copy.amountHeading,
    tableLines: salesLines,
  })
}

export function SalesTwoDashboard() {
  return openDashboard({
    ...plainParts,
    flow: 'side',
    metric: averageMetric,
    panel: 'metricTable',
    tableCaption: copy.salesCaption,
    tableHeadingLeading: copy.saleHeading,
    tableHeadingTrailing: copy.amountHeading,
    tableLines: salesLines,
  })
}

export function FinanceDashboard() {
  return openDashboard({
    ...plainParts,
    flow: 'stack',
    metric: cashMetric,
    panel: 'metricPlate',
    plateKind: 'card',
    plateLabel: copy.cashPlate,
  })
}

export function BankDashboard() {
  return openDashboard({
    ...plainParts,
    flow: 'side',
    metric: checkingMetric,
    panel: 'metricPlate',
    plateKind: 'tall',
    plateLabel: copy.checkingPlate,
  })
}

export function CardsDashboard() {
  return openDashboard({
    ...plainParts,
    flow: 'sideLead',
    metric: spendMetric,
    panel: 'metricPlate',
    plateKind: 'stamp',
    plateLabel: copy.spendPlate,
  })
}

export function CardsTwoDashboard() {
  return openDashboard({
    ...plainParts,
    flow: 'lead',
    metric: drawerMetric,
    panel: 'metricPlate',
    plateKind: 'band',
    plateLabel: copy.drawerPlate,
  })
}

export function FintechDashboard() {
  return openDashboard({
    ...plainParts,
    flow: 'stack',
    metric: payoutMetric,
    panel: 'metricPlate',
    plateKind: 'split',
    plateLabel: copy.payoutPlate,
    plateNote: copy.payoutNote,
  })
}

export function WebsiteDashboard() {
  return openDashboard({
    ...plainParts,
    chartSeries: websiteCharts,
    flow: 'stack',
    panel: 'chart',
  })
}

export function OverviewDashboard() {
  return openDashboard({
    ...plainParts,
    flow: 'stack',
    metric: overviewMetric,
    panel: 'metric',
  })
}

export function ProfileDashboard() {
  return openDashboard({
    ...plainParts,
    flow: 'stack',
    metric: profileMetric,
    panel: 'profile',
    personName: copy.profileName,
  })
}

export function DashboardPreview() {
  return <AnalyticsDashboard />
}
