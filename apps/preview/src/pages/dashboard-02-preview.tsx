import type { ChartReading, ChartSeries } from 'base-native/chart'
import {
  HeaderDashboard,
  type HeaderDashboardFigure,
  type HeaderDashboardKind,
  type HeaderDashboardMetric,
  type HeaderDashboardPerson,
  type HeaderDashboardTable,
} from 'base-native/dashboard-02'

import copy from '@/copy/dashboard-02.json'

const METRIC_CHART_KIND = 'metricChart' as const
const METRIC_FIGURE_KIND = 'metricFigure' as const

const pageNames = [
  copy.analyticsPage,
  copy.trafficPage,
  copy.shopPage,
  copy.customerPage,
  copy.salesPage,
  copy.financePage,
  copy.websitePage,
  copy.overviewPage,
]

const upWeek = {
  amount: copy.upWeekAmount,
  comparison: copy.upWeekComparison,
  trend: 'positive' as const,
}

const downWeek = {
  amount: copy.downWeekAmount,
  comparison: copy.downWeekComparison,
  trend: 'negative' as const,
}

const buyerSpark = {
  amounts: [
    copy.sparkMonday,
    copy.sparkTuesday,
    copy.sparkWednesday,
    copy.sparkThursday,
    copy.sparkFriday,
    copy.sparkSaturday,
    copy.sparkSunday,
  ],
  label: copy.sparkLabel,
}

const paidOrders = {
  id: 'paid-orders',
  change: upWeek,
  figure: copy.paidOrdersFigure,
  label: copy.paidOrdersLabel,
  line: null,
  mark: null,
} satisfies HeaderDashboardMetric

const returnVisits = {
  id: 'return-visits',
  change: downWeek,
  figure: copy.returnVisitsFigure,
  label: copy.returnVisitsLabel,
  line: null,
  mark: null,
} satisfies HeaderDashboardMetric

const newBuyers = {
  id: 'new-buyers',
  change: upWeek,
  figure: copy.newBuyersFigure,
  label: copy.newBuyersLabel,
  line: buyerSpark,
  mark: copy.buyersMark,
} satisfies HeaderDashboardMetric

const studios = {
  id: 'studios',
  change: upWeek,
  figure: copy.studiosFigure,
  label: copy.studiosLabel,
  line: null,
  mark: null,
} satisfies HeaderDashboardMetric

const makers = {
  id: 'makers',
  change: null,
  figure: copy.makersFigure,
  label: copy.makersLabel,
  line: null,
  mark: copy.makersMark,
} satisfies HeaderDashboardMetric

const threads = {
  id: 'threads',
  change: downWeek,
  figure: copy.threadsFigure,
  label: copy.threadsLabel,
  line: null,
  mark: null,
} satisfies HeaderDashboardMetric

const notes = {
  id: 'notes',
  change: null,
  figure: copy.notesFigure,
  label: copy.notesLabel,
  line: null,
  mark: null,
} satisfies HeaderDashboardMetric

const unpaidBills = {
  id: 'unpaid-bills',
  change: downWeek,
  figure: copy.cashMetricFigure,
  label: copy.cashMetricLabel,
  line: null,
  mark: null,
} satisfies HeaderDashboardMetric

const clearing = {
  id: 'clearing',
  change: upWeek,
  figure: copy.bankMetricFigure,
  label: copy.bankMetricLabel,
  line: null,
  mark: null,
} satisfies HeaderDashboardMetric

const charges = {
  id: 'charges',
  change: upWeek,
  figure: copy.plateMetricFigure,
  label: copy.plateMetricLabel,
  line: null,
  mark: null,
} satisfies HeaderDashboardMetric

const pointsEarned = {
  id: 'points-earned',
  change: upWeek,
  figure: copy.walletMetricFigure,
  label: copy.walletMetricLabel,
  line: null,
  mark: null,
} satisfies HeaderDashboardMetric

const pendingTransfers = {
  id: 'pending-transfers',
  change: downWeek,
  figure: copy.transitMetricFigure,
  label: copy.transitMetricLabel,
  line: null,
  mark: null,
} satisfies HeaderDashboardMetric

const orderReadings = [
  { label: copy.jan, amount: copy.orderJanuary },
  { label: copy.feb, amount: copy.orderFebruary },
  { label: copy.mar, amount: copy.orderMarch },
  { label: copy.apr, amount: copy.orderApril },
  { label: copy.may, amount: copy.orderMay },
  { label: copy.jun, amount: copy.orderJune },
] satisfies readonly ChartReading[]

const visitReadings = [
  { label: copy.jan, amount: copy.visitJanuary },
  { label: copy.feb, amount: copy.visitFebruary },
  { label: copy.mar, amount: copy.visitMarch },
  { label: copy.apr, amount: copy.visitApril },
  { label: copy.may, amount: copy.visitMay },
  { label: copy.jun, amount: copy.visitJune },
] satisfies readonly ChartReading[]

const viewReadings = [
  { label: copy.jan, amount: copy.viewJanuary },
  { label: copy.feb, amount: copy.viewFebruary },
  { label: copy.mar, amount: copy.viewMarch },
  { label: copy.apr, amount: copy.viewApril },
  { label: copy.may, amount: copy.viewMay },
  { label: copy.jun, amount: copy.viewJune },
] satisfies readonly ChartReading[]

const returnReadings = [
  { label: copy.jan, amount: copy.returnJanuary },
  { label: copy.feb, amount: copy.returnFebruary },
  { label: copy.mar, amount: copy.returnMarch },
  { label: copy.apr, amount: copy.returnApril },
  { label: copy.may, amount: copy.returnMay },
  { label: copy.jun, amount: copy.returnJune },
] satisfies readonly ChartReading[]

const ordersSeries = {
  name: copy.ordersSeries,
  readings: orderReadings,
} satisfies ChartSeries

const visitsSeries = {
  name: copy.visitsSeries,
  readings: visitReadings,
} satisfies ChartSeries

const viewsSeries = {
  name: copy.viewsSeries,
  readings: viewReadings,
} satisfies ChartSeries

const returnsSeries = {
  name: copy.returnsSeries,
  readings: returnReadings,
} satisfies ChartSeries

const adaMoss = {
  id: 'ada-moss',
  name: copy.adaName,
  detail: copy.adaDetail,
} satisfies HeaderDashboardPerson

const jonHale = {
  id: 'jon-hale',
  name: copy.jonName,
  detail: copy.jonDetail,
} satisfies HeaderDashboardPerson

const priyaSen = {
  id: 'priya-sen',
  name: copy.priyaName,
  detail: copy.priyaDetail,
} satisfies HeaderDashboardPerson

const leePark = {
  id: 'lee-park',
  name: copy.leeName,
  detail: copy.leeDetail,
} satisfies HeaderDashboardPerson

const noorAli = {
  id: 'noor-ali',
  name: copy.noorName,
  detail: copy.noorDetail,
} satisfies HeaderDashboardPerson

const shopTable = {
  caption: copy.shopCaption,
  heads: [copy.goodsHead, copy.soldHead, copy.remainingHead],
  lines: [
    {
      id: 'clay-cup',
      cells: [
        { id: 'clay-cup-name', label: copy.clayCup },
        { id: 'clay-cup-sold', label: copy.clayCupSold },
        { id: 'clay-cup-remaining', label: copy.clayCupRemaining },
      ],
    },
    {
      id: 'wool-throw',
      cells: [
        { id: 'wool-throw-name', label: copy.woolThrow },
        { id: 'wool-throw-sold', label: copy.woolThrowSold },
        { id: 'wool-throw-remaining', label: copy.woolThrowRemaining },
      ],
    },
    {
      id: 'oak-tray',
      cells: [
        { id: 'oak-tray-name', label: copy.oakTray },
        { id: 'oak-tray-sold', label: copy.oakTraySold },
        { id: 'oak-tray-remaining', label: copy.oakTrayRemaining },
      ],
    },
  ],
} satisfies HeaderDashboardTable

const salesTable = {
  caption: copy.salesCaption,
  heads: [copy.orderHead, copy.buyerHead, copy.totalHead],
  lines: [
    {
      id: 'order-1048',
      cells: [
        { id: 'order-1048-id', label: copy.firstOrder },
        { id: 'order-1048-buyer', label: copy.firstBuyer },
        { id: 'order-1048-total', label: copy.firstTotal },
      ],
    },
    {
      id: 'order-1052',
      cells: [
        { id: 'order-1052-id', label: copy.secondOrder },
        { id: 'order-1052-buyer', label: copy.secondBuyer },
        { id: 'order-1052-total', label: copy.secondTotal },
      ],
    },
    {
      id: 'order-1060',
      cells: [
        { id: 'order-1060-id', label: copy.thirdOrder },
        { id: 'order-1060-buyer', label: copy.thirdBuyer },
        { id: 'order-1060-total', label: copy.thirdTotal },
      ],
    },
  ],
} satisfies HeaderDashboardTable

const invoiceTable = {
  caption: copy.invoiceCaption,
  heads: [copy.invoiceHead, copy.studioHead, copy.dueHead],
  lines: [
    {
      id: 'invoice-220',
      cells: [
        { id: 'invoice-220-id', label: copy.firstInvoice },
        { id: 'invoice-220-studio', label: copy.firstStudio },
        { id: 'invoice-220-due', label: copy.firstDue },
      ],
    },
    {
      id: 'invoice-221',
      cells: [
        { id: 'invoice-221-id', label: copy.secondInvoice },
        { id: 'invoice-221-studio', label: copy.secondStudio },
        { id: 'invoice-221-due', label: copy.secondDue },
      ],
    },
  ],
} satisfies HeaderDashboardTable

const cashFigure = {
  amount: copy.cashAmount,
  label: copy.cashLabel,
} satisfies HeaderDashboardFigure

const settledFigure = {
  amount: copy.settledAmount,
  label: copy.settledLabel,
} satisfies HeaderDashboardFigure

const plateFigure = {
  amount: copy.plateAmount,
  label: copy.plateLabel,
} satisfies HeaderDashboardFigure

const walletFigure = {
  amount: copy.walletAmount,
  label: copy.walletLabel,
} satisfies HeaderDashboardFigure

const transitFigure = {
  amount: copy.transitAmount,
  label: copy.transitLabel,
} satisfies HeaderDashboardFigure

const noMetrics: readonly HeaderDashboardMetric[] = []
const noPeople: readonly HeaderDashboardPerson[] = []
const noSeries: readonly ChartSeries[] = []

interface BoardParts {
  figure: HeaderDashboardFigure | null
  kind: HeaderDashboardKind
  metrics: readonly HeaderDashboardMetric[]
  pageName: string
  people: readonly HeaderDashboardPerson[]
  personName: string | null
  series: readonly ChartSeries[]
  table: HeaderDashboardTable | null
}

interface DashboardLink {
  name: string
  sublinks: readonly string[]
}

interface DashboardBoard {
  closeMenuLabel: string
  currentCaption: string
  figure: HeaderDashboardFigure | null
  kind: HeaderDashboardKind
  links: readonly DashboardLink[]
  menuLabel: string
  metrics: readonly HeaderDashboardMetric[]
  people: readonly HeaderDashboardPerson[]
  personName: string | null
  primaryAction: string
  productName: string
  secondaryAction: string
  series: readonly ChartSeries[]
  table: HeaderDashboardTable | null
}

function createLink(name: string) {
  const sublinks: readonly string[] = []

  return { name, sublinks }
}

function placePageFirst(pageName: string) {
  function hasPageName(name: string) {
    const isPage = name == pageName

    return isPage
  }

  const start = pageNames.findIndex(hasPageName)
  const missingPageIndex = -1
  const isMissing = start == missingPageIndex

  if (isMissing) {
    const onlyPage = [pageName]

    return onlyPage.concat(pageNames)
  }

  const earlier = pageNames.slice(0, start)
  const fromPage = pageNames.slice(start)

  return fromPage.concat(earlier)
}

function createBoard(parts: BoardParts): DashboardBoard {
  const orderedNames = placePageFirst(parts.pageName)
  const links = orderedNames.map(createLink)

  return {
    closeMenuLabel: copy.closeMenu,
    currentCaption: copy.mainTitle,
    figure: parts.figure,
    kind: parts.kind,
    links,
    menuLabel: copy.menu,
    metrics: parts.metrics,
    people: parts.people,
    personName: parts.personName,
    primaryAction: copy.primaryAction,
    productName: copy.productName,
    secondaryAction: copy.secondaryAction,
    series: parts.series,
    table: parts.table,
  }
}

export const analyticsBoard = createBoard({
  figure: null,
  kind: METRIC_CHART_KIND,
  metrics: [paidOrders],
  pageName: copy.analyticsPage,
  people: noPeople,
  personName: null,
  series: [ordersSeries],
  table: null,
})

export const analyticsTwoBoard = createBoard({
  figure: null,
  kind: METRIC_CHART_KIND,
  metrics: [returnVisits],
  pageName: copy.analyticsTwoPage,
  people: noPeople,
  personName: null,
  series: [visitsSeries],
  table: null,
})

export const analyticsThreeBoard = createBoard({
  figure: null,
  kind: METRIC_CHART_KIND,
  metrics: [newBuyers],
  pageName: copy.analyticsThreePage,
  people: noPeople,
  personName: null,
  series: [ordersSeries, returnsSeries],
  table: null,
})

export const analyticsFourBoard = createBoard({
  figure: null,
  kind: METRIC_CHART_KIND,
  metrics: [paidOrders, returnVisits],
  pageName: copy.analyticsFourPage,
  people: noPeople,
  personName: null,
  series: [returnsSeries],
  table: null,
})

export const trafficBoard = createBoard({
  figure: null,
  kind: 'chart',
  metrics: noMetrics,
  pageName: copy.trafficPage,
  people: noPeople,
  personName: null,
  series: [visitsSeries, ordersSeries],
  table: null,
})

export const shopBoard = createBoard({
  figure: null,
  kind: 'table',
  metrics: noMetrics,
  pageName: copy.shopPage,
  people: noPeople,
  personName: null,
  series: noSeries,
  table: shopTable,
})

export const customerBoard = createBoard({
  figure: null,
  kind: 'metricList',
  metrics: [paidOrders],
  pageName: copy.customerPage,
  people: [adaMoss, jonHale, priyaSen],
  personName: null,
  series: noSeries,
  table: null,
})

export const customerTwoBoard = createBoard({
  figure: null,
  kind: 'metricList',
  metrics: [returnVisits],
  pageName: copy.customerTwoPage,
  people: [leePark, noorAli],
  personName: null,
  series: noSeries,
  table: null,
})

export const organizationBoard = createBoard({
  figure: null,
  kind: 'metric',
  metrics: [studios],
  pageName: copy.organizationPage,
  people: noPeople,
  personName: null,
  series: noSeries,
  table: null,
})

export const vendorBoard = createBoard({
  figure: null,
  kind: 'metric',
  metrics: [makers],
  pageName: copy.vendorPage,
  people: noPeople,
  personName: null,
  series: noSeries,
  table: null,
})

export const salesBoard = createBoard({
  figure: null,
  kind: 'metricTable',
  metrics: [paidOrders],
  pageName: copy.salesPage,
  people: noPeople,
  personName: null,
  series: noSeries,
  table: salesTable,
})

export const salesTwoBoard = createBoard({
  figure: null,
  kind: 'metricTable',
  metrics: [clearing],
  pageName: copy.salesTwoPage,
  people: noPeople,
  personName: null,
  series: noSeries,
  table: invoiceTable,
})

export const financeBoard = createBoard({
  figure: cashFigure,
  kind: METRIC_FIGURE_KIND,
  metrics: [unpaidBills],
  pageName: copy.financePage,
  people: noPeople,
  personName: null,
  series: noSeries,
  table: null,
})

export const bankBoard = createBoard({
  figure: settledFigure,
  kind: METRIC_FIGURE_KIND,
  metrics: [clearing],
  pageName: copy.bankPage,
  people: noPeople,
  personName: null,
  series: noSeries,
  table: null,
})

export const cardsBoard = createBoard({
  figure: plateFigure,
  kind: METRIC_FIGURE_KIND,
  metrics: [charges],
  pageName: copy.cardsPage,
  people: noPeople,
  personName: null,
  series: noSeries,
  table: null,
})

export const cardsTwoBoard = createBoard({
  figure: walletFigure,
  kind: METRIC_FIGURE_KIND,
  metrics: [pointsEarned],
  pageName: copy.cardsTwoPage,
  people: noPeople,
  personName: null,
  series: noSeries,
  table: null,
})

export const fintechBoard = createBoard({
  figure: transitFigure,
  kind: METRIC_FIGURE_KIND,
  metrics: [pendingTransfers],
  pageName: copy.fintechPage,
  people: noPeople,
  personName: null,
  series: noSeries,
  table: null,
})

export const websiteBoard = createBoard({
  figure: null,
  kind: 'chart',
  metrics: noMetrics,
  pageName: copy.websitePage,
  people: noPeople,
  personName: null,
  series: [viewsSeries],
  table: null,
})

export const overviewBoard = createBoard({
  figure: null,
  kind: 'metric',
  metrics: [threads],
  pageName: copy.overviewPage,
  people: noPeople,
  personName: null,
  series: noSeries,
  table: null,
})

export const profileBoard = createBoard({
  figure: null,
  kind: 'profile',
  metrics: [notes],
  pageName: copy.profilePage,
  people: noPeople,
  personName: copy.personName,
  series: noSeries,
  table: null,
})

export function HeaderDashboardsPreview() {
  return <HeaderDashboard {...analyticsBoard} />
}
